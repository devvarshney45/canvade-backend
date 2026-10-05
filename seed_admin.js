const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "../CanvadeBackend/.env") });
const admin = require("firebase-admin");
const bcrypt = require("bcryptjs");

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
    const email = "canvade.25@gmail.com".toLowerCase();
    const rawPassword = "aNKIT123";
    const name = "Canvade Admin";
    const phoneNumber = "+919999999999";
    
    // Hash password
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    // Create Firebase Auth user
    let uid;
    try {
      const userRecord = await admin.auth().createUser({
        email,
        password: rawPassword,
        emailVerified: true,
        displayName: name
      });
      uid = userRecord.uid;
      console.log("Firebase Auth user created with uid:", uid);
    } catch (err) {
      if (err.code === "auth/email-already-exists") {
        console.log("Auth user already exists, fetching uid...");
        const userRecord = await admin.auth().getUserByEmail(email);
        uid = userRecord.uid;
        // Update password just in case
        await admin.auth().updateUser(uid, { password: rawPassword, emailVerified: true });
      } else {
        throw err;
      }
    }

    const userRef = db.collection("users").doc(uid);
    const doc = await userRef.get();
    
    if (doc.exists) {
      await userRef.update({
        password: hashedPassword,
        role: "institute"
      });
      console.log("User updated in Firestore.");
    } else {
      await userRef.set({
        uid,
        instituteId: "INST999999",
        name,
        email,
        phoneNumber,
        role: "institute",
        displayName: name,
        password: hashedPassword,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      console.log("User inserted into Firestore.");
    }

    console.log("SUCCESS: Admin seeded successfully!");
  } catch (err) {
    console.error("ERROR:", err);
  } finally {
    process.exit(0);
  }
}

run();
