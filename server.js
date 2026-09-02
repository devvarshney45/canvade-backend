const express = require("express");
const swaggerUi = require("swagger-ui-express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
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


// =========================
// SECURITY & RATE LIMITING
// =========================

// Helmet for security headers (HSTS, CSP, X-Content-Type-Options, etc.)
app.use(helmet());
app.use(helmet.hidePoweredBy()); // Explicitly hide X-Powered-By

// General API Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 150, // Limit each IP to 150 requests per `window`
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: { success: false, message: "Too many requests, please try again later." }
});

// Stricter Rate Limiting for Auth/Sensitive routes
const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 requests per window
  message: { success: false, message: "Too many attempts, please try again later." }
});

// Apply general limiter to all API routes
app.use("/api/", apiLimiter);

// =========================
// CORS CONFIGURATION
// =========================

const allowedOrigins = [
  "https://www.canvade.com",
  "https://canvade.com",
  "http://localhost:3000",
  "http://localhost:5173",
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
// HEALTH CHECKS
// =========================

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/livez", (req, res) => {
  res.status(200).send("OK"); // Process liveness
});

app.get("/readyz", (req, res) => {
  // Ideally check DB and Redis connections here
  res.status(200).send("OK"); // Dependency readiness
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