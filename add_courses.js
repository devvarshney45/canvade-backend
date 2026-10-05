const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "../CanvadeBackend/.env") });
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

    const coursesToAdd = [
      { name: "Data Science Professional Course", code: "DSC-101", cat: "Course" },
      { name: "Digital Marketing Masterclass", code: "DMM-102", cat: "Course" },
      { name: "UI/UX Design Fundamentals", code: "UIX-103", cat: "Course" },
      { name: "Full Stack Web Development Workshop", code: "FSW-104", cat: "Workshop" }
    ];

    for (const c of coursesToAdd) {
      const courseRef = db.collection("courses").doc();
      const courseId = courseRef.id;

      const courseData = {
        courseId,
        instituteId,
        slug: `${c.name.toLowerCase().replace(/ /g, '-')}-${courseId}`,
        status: "published",
        isDeleted: false,
        createdBy: ownerUid,
        
        basicDetails: {
          courseTitle: c.name,
          courseCode: c.code,
          about: `This is a comprehensive ${c.cat}.`,
          duration: "3 Months",
          minQual: "Any",
          priorQual: "None",
          locations: ["Online"],
          mode: "Online",
          language: "English",
          level: "Beginner",
          difficulty: "Easy",
          certification: "Yes",
          status: "published",
          category: c.cat,
          isEmiAvailable: false,
        },

        priceDetails: {
          actualPrice: 5000,
          discount: 500,
          currentPrice: 4500,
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
            "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80"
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
      console.log("Created:", c.name);
    }
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}

run();
