import { collection, doc, setDoc } from "firebase/firestore";
import { db } from "./config/firebaseConfig.js";

// Sample admin user data - THAY UID này bằng UID thực từ Firebase Authentication
const adminUser = {
    uid: "PASTE_UID_HERE", // ⚠️ THAY BẰNG UID THỰC TỪ LOG CONSOLE
    email: "admin@gmail.com",
    createdAt: new Date("2025-01-01"),
    displayName: "Admin User",
    isAdmin: true
};

const uploadAdminUser = async () => {
    try {
        console.log("👤 Uploading admin user...");

        const docRef = doc(collection(db, "users"), adminUser.uid);
        await setDoc(docRef, {
            email: adminUser.email,
            createdAt: adminUser.createdAt,
            displayName: adminUser.displayName,
            isAdmin: adminUser.isAdmin,
            note: "Admin user account"
        });

        console.log(`✅ Admin user uploaded successfully: ${adminUser.email}`);
        console.log(`🔑 UID: ${adminUser.uid}`);
        console.log("🎉 Admin user ready to use!");

    } catch (error) {
        console.error("❌ Error uploading admin user:", error);
    }
};

uploadAdminUser().then(() => {
    console.log("Upload completed");
    process.exit(0);
}).catch(err => {
    console.error("Upload failed:", err);
    process.exit(1);
});
