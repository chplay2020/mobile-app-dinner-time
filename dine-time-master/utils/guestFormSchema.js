/**
 * guestFormSchema.js - Schema validation cho form thông tin khách đặt bàn
 * Sử dụng Yup library để validate dữ liệu form khi đặt bàn
 * Kiểm tra tên đầy đủ và số điện thoại của khách hàng
 */

// Import Yup library để tạo validation schema
import * as Yup from "yup";

/**
 * validationSchema - Schema validation cho form guest booking
 * Định nghĩa các rule validate cho thông tin khách hàng khi đặt bàn
 * Được sử dụng trong component FindSlots khi người dùng điền form đặt bàn
 */
const validationSchema = Yup.object().shape({
  // Validation cho trường họ tên
  fullName: Yup.string().required("Name is required"), // Tên bắt buộc phải nhập

  // Validation cho trường số điện thoại
  phoneNumber: Yup.string()
    .required("Phone number is required")           // Số điện thoại bắt buộc
    .matches(/^[0-9]+$/, "Phone number must be digits") // Chỉ chấp nhận số
    .min(10, "Phone number must be at least 10 digits"), // Tối thiểu 10 chữ số
});

export default validationSchema;
