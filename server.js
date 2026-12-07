const express = require("express");
const swaggerUi = require("swagger-ui-express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const userRoutes = require("./src/routes/student/user.routes");
const enrollmentRoutes = require("./src/routes/student/enrollment.routes");
const checkoutRoutes = require("./src/routes/student/checkout.routes");
const cartRoutes = require("./src/routes/student/cart.routes");
const enquiryRoutes = require("./src/routes/student/enquire.routes");
const saveCourse = require("./src/routes/student/saveCourse.routes");
const searchCoursesRoutes = require("./src/routes/student/searchCourses.route");
const compareRoutes = require("./src/routes/student/compare.routes");

const updateRoutes = require("./src/routes/institute/updates.routes");
const courseRoutes = require("./src/routes/institute/course.routes");
const instituteRoutes = require("./src/routes/institute/institute.routes");

const orderRoutes = require("./src/routes/order/order.routes");
const planRoutes = require("./src/routes/plan/plan.routes");
const authRoutes = require("./src/routes/auth.routes");
const swaggerSpec = require("./swagger");

const batchRoutes = require("./src/routes/batch/batch.routes");
const searchRoutes = require("./src/routes/search/search.routes");
const analyticsRoutes = require("./src/routes/institute/analytics.routes");
const courseReviewRoutes = require("./src/routes/institute/courseReview.routes");
const instituteReviewRoutes = require("./src/routes/institute/instituteReview.routes");
const activityRoutes = require("./src/routes/activity/activity.routes");
const revenueRoutes = require("./src/routes/revenue/revenue.routes");
const chatRoutes = require("./src/routes/chat/chat.routes");
const supportRoutes = require("./src/routes/support.routes");

const app = express();

app.use(express.json());
app.use(cookieParser());


// =========================
// CORS CONFIGURATION
// =========================

const allowedOrigins = [
  "https://www.canvade.com",
  "https://canvade.com",
  "http://localhost:3000",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://teach.localhost:5174",
  "http://teach.localhost:5173",
  "https://teach.canvade.com",
  "https://canvade-front.vercel.app",
  "https://teach-canvade-front.vercel.app",
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

app.use(cors(corsOptions));

// =========================
// SECURITY & RATE LIMITING
// =========================

// Helmet for security headers (HSTS, CSP, X-Content-Type-Options, etc.)
app.use(helmet());
app.use(helmet.hidePoweredBy()); // Explicitly hide X-Powered-By

// General API Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 150 requests per `window`
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: { success: false, message: "Too many requests, please try again later." }
});

// Stricter Rate Limiting for Auth/Sensitive routes
const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 20 requests per window
  message: { success: false, message: "Too many attempts, please try again later." }
});

// Apply general limiter to all API routes
app.use("/api/", apiLimiter);

// =========================
// HEALTH CHECKS
// =========================

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/livez", (req, res) => {
  res.status(200).send("OK"); // Process liveness
});

app.get("/readyz", async (req, res) => {
  try {
    const { db } = require("./src/services/firebase");
    await db.collection("_health").limit(1).get();
    res.status(200).send("OK");
  } catch {
    res.status(503).send("DB_UNAVAILABLE");
  }
});

// =========================
// DYNAMIC SITEMAP
// =========================

app.get("/sitemap.xml", async (req, res) => {
  try {
    const { db } = require("./src/services/firebase");
    const DOMAIN = "https://www.canvade.com";

    const staticUrls = [
      { loc: `${DOMAIN}/`, priority: "1.0", changefreq: "daily" },
      { loc: `${DOMAIN}/courses`, priority: "0.9", changefreq: "daily" },
      { loc: `${DOMAIN}/categories`, priority: "0.8", changefreq: "weekly" },
      { loc: `${DOMAIN}/updates`, priority: "0.7", changefreq: "daily" },
      { loc: `${DOMAIN}/about`, priority: "0.6", changefreq: "monthly" },
      { loc: `${DOMAIN}/help-center`, priority: "0.5", changefreq: "monthly" },
      { loc: `${DOMAIN}/privacy-policy`, priority: "0.4", changefreq: "monthly" },
      { loc: `${DOMAIN}/terms`, priority: "0.4", changefreq: "monthly" },
    ];

    // Fetch active institutes
    const [institutesSnap, coursesSnap] = await Promise.all([
      db.collection("institutes").where("isDeleted", "==", false).limit(500).get(),
      db.collection("courses").where("status", "==", "published").where("isDeleted", "==", false).limit(500).get(),
    ]);

    const dynamicUrls = [];
    institutesSnap.forEach((doc) => {
      dynamicUrls.push({ loc: `${DOMAIN}/instituteview/${doc.id}`, priority: "0.8", changefreq: "weekly" });
    });
    coursesSnap.forEach((doc) => {
      dynamicUrls.push({ loc: `${DOMAIN}/courseview/${doc.id}`, priority: "0.8", changefreq: "weekly" });
    });

    const today = new Date().toISOString().slice(0, 10);
    const allUrls = [...staticUrls, ...dynamicUrls];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join("\n")}
</urlset>`;

    res.setHeader("Content-Type", "application/xml");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.status(200).send(xml);
  } catch (err) {
    console.error("Sitemap generation error:", err);
    res.status(500).send("Failed to generate sitemap");
  }
});


// =========================
// SWAGGER
// =========================

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);


// =========================
// ROUTES
// =========================

app.use("/api/users", userRoutes);

app.use("/api/auth", strictLimiter, authRoutes);

app.use("/api/institute", instituteRoutes);

app.use("/api/enrollments", enrollmentRoutes);

app.use("/api/checkout", checkoutRoutes);

app.use("/api/cart", cartRoutes);

app.use("/api/compare", compareRoutes);

app.use("/api/enquiries", enquiryRoutes);

app.use("/api/saved-courses", saveCourse);

app.use("/api/search", searchCoursesRoutes);

app.use("/api/updates", updateRoutes);

app.use("/api/courses", courseRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/plans", planRoutes);

app.use("/api/batches", batchRoutes);

// Search routes are mounted separately to avoid
// shadowing the student search routes.
app.use("/api/global-search", searchRoutes);

app.use("/api/analytics", analyticsRoutes);

app.use("/api/course-reviews", courseReviewRoutes);

app.use("/api/institute-reviews", instituteReviewRoutes);

app.use("/api/activities", activityRoutes);

app.use("/api/revenue", revenueRoutes);

app.use("/api/chat", chatRoutes);

app.use("/api/support", supportRoutes);


// =========================
// STATIC FILES
// =========================

app.use("/uploads", express.static("uploads"));


// =========================
// GLOBAL ERROR HANDLER
// =========================

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err);

  // CORS errors
  if (err.message === "Origin not allowed") {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed.",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error.",
    ...(process.env.NODE_ENV !== "production" && {
      error: err.message,
    }),
  });
});


// =========================
// SERVER
// =========================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;