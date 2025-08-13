// Import components cần thiết từ React Native và Expo
import { View, Text } from "react-native";
import React from "react";
import { Tabs } from "expo-router";
// Import file màu sắc và icons
import { Colors } from "../../assets/Colors";
import Ionicons from "@expo/vector-icons/Ionicons";

/**
 * TabLayout - Component layout cho bottom tab navigation
 * Quản lý navigation bar dưới cùng với 3 tabs chính:
 * - Home: Trang chủ hiển thị danh sách nhà hàng
 * - History: Lịch sử đặt bàn của người dùng  
 * - Profile: Thông tin cá nhân và cài đặt
 * @returns {JSX.Element} Tab navigator với 3 tabs được cấu hình
 */
const TabLayout = () => {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Ẩn header mặc định
        tabBarActiveTintColor: Colors.PRIMARY, // Màu khi tab được chọn
        tabBarInActiveTintColor: Colors.dark.text, // Màu khi tab không được chọn
        tabBarStyle: {
          backgroundColor: Colors.SECONDARY, // Màu nền của tab bar
          paddingBottom: 14, // Padding dưới
          height: 75, // Chiều cao tab bar
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "bold" }, // Style cho text label
      }}
    >
      {/* Tab Home - Trang chủ */}
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <Ionicons name="home" size={24} color={color} />
          ),
        }}
      />

      {/* Tab History - Lịch sử đặt bàn */}
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ color }) => (
            <Ionicons name="time" size={24} color={color} />
          ),
        }}
      />

      {/* Tab Profile - Thông tin cá nhân */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => (
            <Ionicons name="person-sharp" size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
};

export default TabLayout;
