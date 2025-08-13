/**
 * Firebase Configuration File
 * File cấu hình kết nối Firebase cho ứng dụng Dine Time
 * Bao gồm thiết lập Firebase App, Firestore Database và Authentication
 */

// Import các function cần thiết từ Firebase SDK
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

/**
 * firebaseConfig - Cấu hình Firebase project
 * Chứa các thông tin kết nối đến Firebase project của ứng dụng
 * CẢNH BÁO: Trong production, nên sử dụng environment variables để bảo mật
 */
const firebaseConfig = {
  apiKey: "AIzaSyCnkRR-9W2Ex7EGYGFGt6wn-7TWkvT1LEc", // API key để xác thực
  authDomain: "dine-time-app-f585e.firebaseapp.com", // Domain cho Firebase Auth
  projectId: "dine-time-app-f585e", // ID của Firebase project
  storageBucket: "dine-time-app-f585e.firebasestorage.app", // Bucket cho Firebase Storage
  messagingSenderId: "1089673620289", // ID cho Firebase Cloud Messaging
  appId: "1:1089673620289:web:d4b87e7f40079b84688fc0" // ID của ứng dụng web
};

// Khởi tạo Firebase app với cấu hình đã định nghĩa
export const app = initializeApp(firebaseConfig);

// Khởi tạo Firestore database - sử dụng để lưu trữ dữ liệu
export const db = getFirestore(app);

// Khởi tạo Firebase Authentication - sử dụng để quản lý đăng nhập/đăng ký
export const auth = getAuth(app);
