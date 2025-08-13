/**
 * authSchema.js - Schema validation cho authentication
 * Sử dụng Yup library để validate dữ liệu form đăng ký/đăng nhập
 * Đảm bảo dữ liệu người dùng nhập vào đúng format và đầy đủ
 */

// Import Yup library để tạo validation schema
import * as Yup from "yup";

/**
 * validationSchema - Schema validation cho form authentication
 * Định nghĩa các rule validate cho email và password
 * Được sử dụng trong các form đăng ký và đăng nhập
 */
const validationSchema = Yup.object().shape({
  // Validation cho trường email
  email: Yup.string()
    .required("Email is required")        // Email bắt buộc phải nhập
    .email("Invalid email format"),       // Email phải đúng format (có @ và domain)

  // Validation cho trường password
  password: Yup.string()
    .required("Password is required")     // Password bắt buộc phải nhập
    .min(6, "Password must be at least 6 characters long"), // Password tối thiểu 6 ký tự
});

export default validationSchema;
