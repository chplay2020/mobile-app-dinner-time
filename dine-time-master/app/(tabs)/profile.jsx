/**
 * profile.jsx - Màn hình thông tin cá nhân và cài đặt
 * Hiển thị thông tin người dùng và cung cấp chức năng đăng xuất
 * Hỗ trợ cả user thường và admin
 */

// Import các components và utilities cần thiết
import { View, Text, TouchableOpacity, Alert } from "react-native";
import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

// Import Firebase Authentication
import { getAuth, signOut } from "firebase/auth";

/**
 * profile - Component màn hình profile người dùng
 * Hiển thị email người dùng và nút đăng xuất
 * @returns {JSX.Element} Màn hình profile với thông tin user
 */
export default function profile() {
  // Hooks
  const router = useRouter();
  const auth = getAuth();

  // State lưu email người dùng
  const [userEmail, setUserEmail] = useState(null);

  // Effect load thông tin user khi component mount
  useEffect(() => {
    /**
     * fetchUserEmail - Lấy email người dùng từ AsyncStorage
     */
    const fetchUserEmail = async () => {
      const email = await AsyncStorage.getItem("userEmail");
      setUserEmail(email);
    };

    fetchUserEmail();
  }, []);

  /**
   * handleLogout - Xử lý đăng xuất người dùng
   * Xóa dữ liệu session và điều hướng về landing page
   */
  const handleLogout = async () => {
    try {
      await signOut(auth);
      await AsyncStorage.removeItem("userEmail");
      setUserEmail(null);

      Alert.alert("Logged out", "You have been logged out successfully.");
      router.push("/signin");
    } catch (error) {
      Alert.alert("Logged Error", "Error while logging out");
    }
  };
  const handleSignup = () => {
    router.push("/signup");
  };
  return (
    <View className="flex-1 justify-center items-center bg-[#2b2b2b]">
      <Text className="text-xl text-[#f49b33] font-semibold mb-4">
        User Profile
      </Text>
      {userEmail ? (
        <>
          <Text className="text-white text-lg mb-6">Email: {userEmail}</Text>
          <TouchableOpacity
            onPress={handleLogout}
            className="p-2 my-2 bg-[#f49b33]  text-black rounded-lg mt-10"
          >
            <Text className="text-lg font-semibold text-center">Logout</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text className="text-white text-lg mb-6">Bạn chưa đăng nhập</Text>
          <TouchableOpacity
            onPress={handleSignup}
            className="p-2 my-2 bg-[#f49b33]  text-black rounded-lg mt-10"
          >
            <Text className="text-lg font-semibold text-center">Sign Up</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}
