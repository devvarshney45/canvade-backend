const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "../CanvadeBackend/.env") });
// Manually init firebase to avoid module issues
const admin = require("firebase-admin");

if (!admin.apps.length) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_KEY);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  });
}
const db = admin.firestore();

async function run() {
  try {
    const instituteSnap = await db.collection("institutes").limit(1).get();
    if (instituteSnap.empty) {
      console.log("No institutes found.");
      return;
    }
    const institute = instituteSnap.docs[0];
    const instituteId = institute.id;
    const ownerUid = institute.data().ownerUid;

    const courseRef = db.collection("courses").doc();
    const courseId = courseRef.id;

    const courseData = {
      courseId,
      instituteId,
      slug: `test-course-5-images-${courseId}`,
      status: "published",
      isDeleted: false,
      createdBy: ownerUid,
      
      basicDetails: {
        courseTitle: "Test Course 5 Images",
        courseCode: "TST-5IMG",
        about: "Testing multiple images",
        duration: "3 Months",
        minQual: "Any",
        priorQual: "None",
        locations: ["Test Location"],
        mode: "Online",
        language: "English",
        level: "Beginner",
        difficulty: "Easy",
        certification: "Yes",
        status: "published",
        category: "Testing",
        isEmiAvailable: false,
      },

      priceDetails: {
        actualPrice: 1000,
        discount: 100,
        currentPrice: 900,
        priceBreakReasons: [],
        courseExpenses: [],
        scholarships: [],
        isEmiAvailable: false,
      },

      curriculumDetails: [],
      batchPlan: [],
      faculty: [],

      uploadMaterials: {
        thumbnail: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
        images: [
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80"
        ],
        video: "",
        instituteDocuments: [],
        studentMaterials: []
      },

      faqs: [],

      totalViews: 0,
      viewerIds: [],
      totalEnquiries: 0,
      totalStudents: 0,

      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await courseRef.set(courseData);
    console.log("SUCCESS: Created course with ID:", courseId);
    console.log("Course Title: Test Course 5 Images");
  } catch (err) {
    console.error("ERROR:", err);
  } finally {
    process.exit(0);
  }
}

run();
