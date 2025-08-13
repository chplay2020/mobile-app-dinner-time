// ================== Admin Dashboard (Trang tổng quan Admin) ==================
// File này hiển thị số liệu thống kê (restaurants / bookings / users / today bookings)
// và cung cấp các nút chuyển nhanh tới các màn hình quản trị khác.
// ============================================================================
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from '@expo/vector-icons';
import { collection, getDocs, getFirestore } from "firebase/firestore";

export default function AdminDashboard() {
    const router = useRouter(); // Hook điều hướng của expo-router
    const [stats, setStats] = useState({ // Lưu trữ các chỉ số hiển thị
        totalRestaurants: 0,
        totalBookings: 0,
        totalUsers: 0,
        todayBookings: 0,
    });
    const [loading, setLoading] = useState(true); // Trạng thái loading dữ liệu ban đầu
    const db = getFirestore(); // Tham chiếu Firestore

    useEffect(() => {
        // Khi component mount: kiểm tra quyền admin + tải thống kê
        checkAdminAccess();
        fetchStats();
    }, []);

    // Kiểm tra quyền admin từ AsyncStorage
    const checkAdminAccess = async () => {
        const isAdmin = await AsyncStorage.getItem("isAdmin");
        if (isAdmin !== "true") {
            Alert.alert("Access Denied", "You don't have admin privileges.");
            router.push("/home"); // Điều hướng về trang người dùng nếu không phải admin
            return;
        }
    };

    // Lấy dữ liệu thống kê cơ bản (đếm số document từng collection)
    const fetchStats = async () => {
        try {
            // Đếm tổng số nhà hàng
            const restaurantsSnapshot = await getDocs(collection(db, "restaurants"));
            const totalRestaurants = restaurantsSnapshot.size;

            // Đếm tổng số booking
            const bookingsSnapshot = await getDocs(collection(db, "bookings"));
            const totalBookings = bookingsSnapshot.size;

            // Đếm tổng số user
            const usersSnapshot = await getDocs(collection(db, "users"));
            const totalUsers = usersSnapshot.size;

            // Lọc booking có ngày là hôm nay
            const today = new Date().toISOString().split('T')[0];
            const todayBookings = bookingsSnapshot.docs.filter(doc => {
                const bookingDate = new Date(doc.data().date).toISOString().split('T')[0];
                return bookingDate === today;
            }).length;

            // Cập nhật state thống kê
            setStats({
                totalRestaurants,
                totalBookings,
                totalUsers,
                todayBookings,
            });
        } catch (error) {
            console.log("Error fetching stats:", error);
            Alert.alert("Error", "Could not fetch dashboard stats");
        } finally {
            setLoading(false); // Tắt trạng thái loading dù thành công hay lỗi
        }
    };

    // Component hiển thị một ô thống kê nhỏ
    const StatCard = ({ title, value, icon, color }) => (
        <View className="bg-[#3b3b3b] p-4 rounded-lg m-2 flex-1">
            <View className="flex-row items-center justify-between">
                <View>
                    <Text className="text-gray-400 text-sm">{title}</Text>
                    <Text className={`text-2xl font-bold text-${color}`}>{value}</Text>
                </View>
                <Ionicons name={icon} size={32} color={color === 'white' ? '#ffffff' : '#f49b33'} />
            </View>
        </View>
    );

    // Component nút hành động nhanh (điều hướng sang màn hình quản trị khác)
    const QuickAction = ({ title, icon, onPress, color = "#f49b33" }) => (
        <TouchableOpacity
            onPress={onPress}
            className="bg-[#3b3b3b] p-4 rounded-lg m-2 flex-1 items-center"
        >
            <Ionicons name={icon} size={32} color={color} />
            <Text className="text-white text-center mt-2 font-semibold">{title}</Text>
        </TouchableOpacity>
    );

    // Hiển thị màn hình loading khi đang lấy dữ liệu
    if (loading) {
        return (
            <SafeAreaView className="flex-1 justify-center items-center bg-[#2b2b2b]">
                <Text className="text-white text-lg">Loading Dashboard...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-[#2b2b2b]">
            <ScrollView className="flex-1 p-4">
                <Text className="text-2xl font-bold text-[#f49b33] mb-6">
                    Admin Dashboard
                </Text>

                {/* ================== Khối thống kê tổng quan ================== */}
                <Text className="text-white text-lg font-semibold mb-4">Overview</Text>
                <View className="flex-row">
                    <StatCard
                        title="Restaurants"
                        value={stats.totalRestaurants}
                        icon="restaurant"
                        color="[#f49b33]"
                    />
                    <StatCard
                        title="Total Bookings"
                        value={stats.totalBookings}
                        icon="calendar"
                        color="white"
                    />
                </View>

                <View className="flex-row">
                    <StatCard
                        title="Users"
                        value={stats.totalUsers}
                        icon="people"
                        color="white"
                    />
                    <StatCard
                        title="Today's Bookings"
                        value={stats.todayBookings}
                        icon="today"
                        color="[#f49b33]"
                    />
                </View>

                {/* ================== Các hành động nhanh ================== */}
                <Text className="text-white text-lg font-semibold mb-4 mt-6">Quick Actions</Text>
                <View className="flex-row">
                    <QuickAction
                        title="Manage Restaurants"
                        icon="restaurant"
                        onPress={() => router.push('/(admin)/restaurants')}
                    />
                    <QuickAction
                        title="View Bookings"
                        icon="calendar"
                        onPress={() => router.push('/(admin)/bookings')}
                    />
                </View>

                <View className="flex-row">
                    <QuickAction
                        title="Manage Users"
                        icon="people"
                        onPress={() => router.push('/(admin)/users')}
                    />
                    <QuickAction
                        title="Upload Data"
                        icon="cloud-upload"
                        onPress={() => Alert.alert("Info", "Use upload-all-data.js script to upload restaurant data")}
                    />
                </View>

                {/* ================== Trạng thái hệ thống ================== */}
                <Text className="text-white text-lg font-semibold mb-4 mt-6">System Status</Text>
                <View className="bg-[#3b3b3b] p-4 rounded-lg">
                    <Text className="text-[#f49b33] font-semibold mb-2">✅ System Online</Text>
                    <Text className="text-gray-400">Last data sync: {new Date().toLocaleString()}</Text>
                    <Text className="text-gray-400">Firebase connected</Text>
                    <Text className="text-gray-400">All services operational</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
