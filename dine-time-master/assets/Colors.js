/**
 * Colors.js - File định nghĩa bảng màu cho ứng dụng Dine Time
 * Chứa tất cả các màu sắc được sử dụng trong ứng dụng
 * Hỗ trợ cả theme sáng và tối, cùng với màu chủ đạo của brand
 */

// Định nghĩa màu tint cho theme sáng (xanh dương)
const tintColorLight = "#0a7ea4";
// Định nghĩa màu tint cho theme tối (trắng)
const tintColorDark = "#fff";
// Màu chính của brand (cam)
const primary = "#f49b33";
// Màu phụ của brand (xám đen)
const secondary = "#2b2b2b";

/**
 * Colors - Object chứa toàn bộ bảng màu của ứng dụng
 * Được chia thành các nhóm: light theme, dark theme, và màu brand
 */
export const Colors = {
  // Bảng màu cho theme sáng
  light: {
    text: "#11181C",           // Màu text chính (đen)
    background: "#fff",        // Màu nền chính (trắng)
    tint: tintColorLight,      // Màu tint (xanh dương)
    icon: "#687076",           // Màu icon mặc định (xám)
    tabIconDefault: "#687076", // Màu icon tab không được chọn
    tabIconSelected: tintColorLight, // Màu icon tab được chọn
  },

  // Bảng màu cho theme tối
  dark: {
    text: "#ecedee",           // Màu text chính (trắng kem)
    background: "#151718",     // Màu nền chính (đen)
    tint: tintColorDark,       // Màu tint (trắng)
    icon: "#9BA1A6",           // Màu icon mặc định (xám nhạt)
    tabIconDefault: "#9ba1a6", // Màu icon tab không được chọn
    tabIconSelected: tintColorDark, // Màu icon tab được chọn
  },

  // Màu chính của brand
  PRIMARY: primary,    // Màu cam chủ đạo (#f49b33)
  SECONDARY: secondary, // Màu xám đen phụ (#2b2b2b)
};
