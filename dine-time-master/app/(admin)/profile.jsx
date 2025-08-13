// ================== Hồ sơ Admin (Admin Profile) ==================
// Hiển thị thông tin email admin, các shortcut điều hướng và chức năng đăng xuất.
// Cho phép chuyển sang giao diện người dùng thường.
// =================================================================
import {
    View,
    Text,
    TouchableOpacity,
    Alert,
    ScrollView
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from '@expo/vector-icons';
import { getAuth, signOut } from "firebase/auth";

export default function AdminProfile() {
    const router = useRouter(); // Điều hướng
    const auth = getAuth(); // Firebase Auth
    const [userEmail, setUserEmail] = useState(null); // Email user hiện tại
    const [loading, setLoading] = useState(true); // Trạng thái loading info

    useEffect(() => {
        fetchUserInfo(); // Lấy email lưu trong AsyncStorage
    }, []);

    // Đọc thông tin email user từ AsyncStorage
    const fetchUserInfo = async () => {
        try {
            const email = await AsyncStorage.getItem("userEmail");
            setUserEmail(email);
        } catch (error) {
            console.log("Error fetching user info:", error);
        } finally {
            setLoading(false);
        }
    };

    // Hộp thoại xác nhận đăng xuất
    const handleLogout = async () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Logout",
                    style: "destructive",
                    onPress: performLogout
                }
            ]
        );
    };

    // Thực hiện signOut + xóa dữ liệu cục bộ
    const performLogout = async () => {
        try {
            await signOut(auth);
            await AsyncStorage.multiRemove(["userEmail", "isGuest", "isAdmin"]);

            Alert.alert("Success", "Logged out successfully");
            router.push("/signin");
        } catch (error) {
            console.log("Logout error:", error);
            Alert.alert("Error", "Failed to logout");
        }
    };

    // Chuyển qua app người dùng (tabs/home)
    const navigateToUserApp = () => {
        Alert.alert(
            "Switch to User App",
            "Do you want to switch to the user interface?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Switch",
                    onPress: () => router.push("/home")
                }
            ]
        );
    };

    // Component hiển thị một dòng tùy chọn trong profile
    const ProfileOption = ({ icon, title, subtitle, onPress, color = "#f49b33" }) => (
        <TouchableOpacity
            onPress={onPress}
            className="bg-[#3b3b3b] p-4 rounded-lg mb-3 flex-row items-center"
        >
            <View className="mr-4">
                <Ionicons name={icon} size={24} color={color} />
            </View>
            <View className="flex-1">
                <Text className="text-white font-semibold text-lg">{title}</Text>
                {subtitle && (
                    <Text className="text-gray-400 text-sm mt-1">{subtitle}</Text>
                )}
            </View>
            <Ionicons name="chevron-forward" size={20} color="#888" />
        </TouchableOpacity>
    );

    // Màn hình loading ban đầu
    if (loading) {
        return (
            <SafeAreaView className="flex-1 justify-center items-center bg-[#2b2b2b]">
                <Text className="text-white text-lg">Loading Profile...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-[#2b2b2b]">
            <ScrollView className="flex-1 p-4">
                <Text className="text-2xl font-bold text-[#f49b33] mb-6">
                    Admin Profile
                </Text>

                {/* Thông tin chung của Admin */}
                <View className="bg-[#3b3b3b] p-6 rounded-lg mb-6">
                    <View className="items-center">
                        <View className="bg-[#f49b33] p-4 rounded-full mb-4">
                            <Ionicons name="person" size={40} color="#2b2b2b" />
                        </View>
                        <Text className="text-white text-xl font-bold mb-2">Administrator</Text>
                        <Text className="text-gray-400 text-lg">{userEmail}</Text>

                        <View className="bg-[#f49b33] px-3 py-1 rounded-full mt-3">
                            <Text className="text-[#2b2b2b] font-bold text-sm">ADMIN ACCESS</Text>
                        </View>
                    </View>
                </View>

                {/* Các shortcut điều hướng nhanh */}
                <Text className="text-white text-lg font-semibold mb-4">Quick Access</Text>

                <ProfileOption
                    icon="home"
                    title="Dashboard"
                    subtitle="View system overview and statistics"
                    onPress={() => router.push('/(admin)')}
                />

                <ProfileOption
                    icon="restaurant"
                    title="Manage Restaurants"
                    subtitle="Add, edit, or remove restaurants"
                    onPress={() => router.push('/(admin)/restaurants')}
                />

                <ProfileOption
                    icon="calendar"
                    title="View Bookings"
                    subtitle="Monitor all customer reservations"
                    onPress={() => router.push('/(admin)/bookings')}
                />

                <ProfileOption
                    icon="people"
                    title="Manage Users"
                    subtitle="Control user accounts and permissions"
                    onPress={() => router.push('/(admin)/users')}
                />

                {/* Đường kẻ phân tách */}
                <View className="border-t border-gray-600 my-6" />

                <Text className="text-white text-lg font-semibold mb-4">System Actions</Text>

                <ProfileOption
                    icon="phone-portrait"
                    title="Switch to User App"
                    subtitle="Experience the customer interface"
                    onPress={navigateToUserApp}
                    color="#4CAF50"
                />

                <ProfileOption
                    icon="cloud-upload"
                    title="Data Management"
                    subtitle="Use upload scripts to sync restaurant data"
                    onPress={() => Alert.alert(
                        "Data Management",
                        "Use the following scripts to manage data:\n\n• upload-all-data.js - Upload restaurants, carousel, slots\n• upload-admin.js - Create admin users\n\nRun these scripts from your terminal in the project directory."
                    )}
                    color="#2196F3"
                />

                {/* Nút đăng xuất */}
                <View className="mt-8">
                    <TouchableOpacity
                        onPress={handleLogout}
                        className="bg-red-600 p-4 rounded-lg flex-row items-center justify-center"
                    >
                        <Ionicons name="log-out" size={24} color="white" />
                        <Text className="text-white font-semibold text-lg ml-3">Logout</Text>
                    </TouchableOpacity>
                </View>

                {/* Thông tin phiên bản */}
                <View className="mt-6 p-4 bg-[#3b3b3b] rounded-lg">
                    <Text className="text-gray-400 text-center text-sm">
                        Dine Time Admin Panel v1.0{'\n'}
                        Built with React Native & Expo
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
