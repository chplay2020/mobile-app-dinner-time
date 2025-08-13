import { collection, doc, setDoc } from "firebase/firestore";
import { restaurants, carouselImages, slots } from "./store/restaurants.js";
import { db } from "./config/firebaseConfig.js";

const uploadRestaurants = async () => {
    console.log("Uploading restaurants...");
    try {
        for (let i = 0; i < restaurants.length; i++) {
            const restaurant = restaurants[i];
            const docRef = doc(collection(db, "restaurants"), `restaurant_${i + 1}`);
            await setDoc(docRef, restaurant);
            console.log(`Uploaded restaurant_${i + 1}: ${restaurant.name}`);
        }
        console.log("✅ Restaurants uploaded successfully");
    } catch (e) {
        console.error("❌ Error uploading restaurants:", e);
        throw e;
    }
};

const uploadCarousel = async () => {
    console.log("Uploading carousel images...");
    try {
        for (let i = 0; i < carouselImages.length; i++) {
            const carousel = carouselImages[i];
            const docRef = doc(collection(db, "carousel"), `carousel_${i + 1}`);
            await setDoc(docRef, carousel);
            console.log(`Uploaded carousel_${i + 1}`);
        }
        console.log("✅ Carousel images uploaded successfully");
    } catch (e) {
        console.error("❌ Error uploading carousel:", e);
        throw e;
    }
};

const uploadSlots = async () => {
    console.log("Uploading slots...");
    try {
        for (let i = 0; i < slots.length; i++) {
            const slot = slots[i];
            const docRef = doc(collection(db, "slots"), `slot_${i + 1}`);
            await setDoc(docRef, slot);
            console.log(`Uploaded slot_${i + 1} for ${slot.restaurantRef}`);
        }
        console.log("✅ Slots uploaded successfully");
    } catch (e) {
        console.error("❌ Error uploading slots:", e);
        throw e;
    }
};

const uploadAllData = async () => {
    try {
        console.log("🚀 Starting data upload...");
        await uploadRestaurants();
        await uploadCarousel();
        await uploadSlots();
        console.log("🎉 All data uploaded successfully!");
    } catch (error) {
        console.error("💥 Upload failed:", error);
        process.exit(1);
    }
};

uploadAllData().then(() => {
    console.log("Upload completed successfully");
    process.exit(0);
}).catch(err => {
    console.error("Upload failed:", err);
    process.exit(1);
});
