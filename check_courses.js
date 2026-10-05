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
    const courses = await db.collection("courses").get();
    console.log(`Total courses in DB: ${courses.size}`);
    courses.forEach(c => {
      console.log(`Course: ${c.id}, Title: ${c.data().basicDetails?.courseTitle}, CreatedBy: ${c.data().createdBy}`);
    });
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}

run();
