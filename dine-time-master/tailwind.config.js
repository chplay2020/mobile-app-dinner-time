/**
 * tailwind.config.js - Cấu hình Tailwind CSS cho React Native
 * File cấu hình Tailwind CSS được tích hợp với NativeWind
 * Cho phép sử dụng Tailwind utility classes trong React Native components
 */

/** @type {import('tailwindcss').Config} */
module.exports = {
  // Định nghĩa các file nào sẽ được scan để tìm Tailwind classes
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],

  // Sử dụng NativeWind preset cho React Native compatibility
  presets: [require("nativewind/preset")],

  // Theme customization - có thể extend thêm colors, spacing, etc.
  theme: {
    extend: {
      // Custom theme extensions có thể được thêm ở đây
      // Ví dụ: colors, fontFamily, spacing, etc.
    },
  },

  // Plugins bổ sung (hiện tại chưa sử dụng)
  plugins: [],
};
