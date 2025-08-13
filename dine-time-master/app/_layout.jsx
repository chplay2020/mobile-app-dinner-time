// Import Stack navigator từ expo-router để tạo navigation stack
import { Stack } from "expo-router";
// Import file CSS global để áp dụng styles cho toàn bộ ứng dụng
import "../global.css";

/**
 * RootLayout - Component layout chính của ứng dụng
 * Đây là layout gốc quản lý navigation structure của toàn bộ app
 * @returns {JSX.Element} Stack navigator với các screen được định nghĩa
 */
export default function RootLayout() {
  return (
    // Stack navigator với header bị ẩn cho tất cả screens
    <Stack screenOptions={{ headerShown: false }}>
      {/* Screen chính (landing page) */}
      <Stack.Screen name="index" />
      {/* Screen group cho tab navigation */}
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
