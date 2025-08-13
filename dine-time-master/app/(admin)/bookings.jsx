// ================== Quản lý Đặt Chỗ (Bookings Management) ==================
// Hiển thị danh sách tất cả bookings, cho phép hủy (xóa) và xem trạng thái.
// Trạng thái xác định theo ngày: Past / Today / Upcoming.
// ===========================================================================
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Alert,
    RefreshControl
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from '@expo/vector-icons';
import {
    collection,
    getDocs,
    doc,
    deleteDoc,
    getFirestore,
    orderBy,
    query
} from "firebase/firestore";

export default function BookingsManagement() {
    const [bookings, setBookings] = useState([]); // Danh sách bookings
    const [loading, setLoading] = useState(true); // Trạng thái tải ban đầu
    const [refreshing, setRefreshing] = useState(false); // Trạng thái pull-to-refresh
    const db = getFirestore(); // Firestore instance

    useEffect(() => {
        fetchBookings(); // Tải bookings khi mount
    }, []);

    // Lấy danh sách bookings từ Firestore (sắp xếp theo ngày giảm dần)
    const fetchBookings = async () => {
        try {
            const bookingsQuery = query(
                collection(db, "bookings"),
                orderBy("date", "desc")
            );
            const bookingsSnapshot = await getDocs(bookingsQuery);
            const bookingsList = bookingsSnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            setBookings(bookingsList);
        } catch (error) {
            console.log("Error fetching bookings:", error);
            Alert.alert("Error", "Could not fetch bookings");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Trigger khi người dùng kéo refresh
    const onRefresh = () => {
        setRefreshing(true);
        fetchBookings();
    };

    // Hộp thoại xác nhận hủy booking
    const handleDelete = (booking) => {
        Alert.alert(
            "Cancel Booking",
            `Cancel booking for ${booking.email} on ${new Date(booking.date).toLocaleDateString()}?`,
            [
                { text: "No", style: "cancel" },
                {
                    text: "Yes, Cancel",
                    style: "destructive",
                    onPress: () => deleteBooking(booking.id)
                }
            ]
        );
    };

    // Thực sự xóa booking theo ID
    const deleteBooking = async (bookingId) => {
        try {
            await deleteDoc(doc(db, "bookings", bookingId));
            fetchBookings(); // Refresh list
            Alert.alert("Success", "Booking cancelled successfully");
        } catch (error) {
            console.log("Error deleting booking:", error);
            Alert.alert("Error", "Could not cancel booking");
        }
    };

    // Trả màu theo trạng thái ngày đặt
    const getStatusColor = (date) => {
        const bookingDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        bookingDate.setHours(0, 0, 0, 0);

        if (bookingDate < today) return "#888"; // Past - Gray
        if (bookingDate.getTime() === today.getTime()) return "#f49b33"; // Today - Orange
        return "#4CAF50"; // Future - Green
    };

    // Trả text mô tả trạng thái
    const getStatusText = (date) => {
        const bookingDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        bookingDate.setHours(0, 0, 0, 0);

        if (bookingDate < today) return "Completed";
        if (bookingDate.getTime() === today.getTime()) return "Today";
        return "Upcoming";
    };

    // Component hiển thị 1 booking
    const BookingCard = ({ item }) => (
        <View className="bg-[#3b3b3b] p-4 rounded-lg mb-3">
            <View className="flex-row justify-between items-start mb-3">
                <View className="flex-1">
                    <Text className="text-white font-bold text-lg mb-1">
                        {item.restaurant?.name || "Unknown Restaurant"}
                    </Text>
                    <View
                        className="px-2 py-1 rounded self-start"
                        style={{ backgroundColor: getStatusColor(item.date) }}
                    >
                        <Text className="text-white text-xs font-semibold">
                            {getStatusText(item.date)}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    onPress={() => handleDelete(item)}
                    className="p-2"
                >
                    <Ionicons name="trash" size={20} color="#ff6b6b" />
                </TouchableOpacity>
            </View>

            <View className="space-y-2">
                <View className="flex-row items-center">
                    <Ionicons name="person" size={16} color="#f49b33" />
                    <Text className="text-gray-300 ml-2">{item.email}</Text>
                </View>

                <View className="flex-row items-center">
                    <Ionicons name="calendar" size={16} color="#f49b33" />
                    <Text className="text-gray-300 ml-2">
                        {new Date(item.date).toLocaleDateString('vi-VN')}
                    </Text>
                </View>

                <View className="flex-row items-center">
                    <Ionicons name="time" size={16} color="#f49b33" />
                    <Text className="text-gray-300 ml-2">{item.slot}</Text>
                </View>

                <View className="flex-row items-center">
                    <Ionicons name="people" size={16} color="#f49b33" />
                    <Text className="text-gray-300 ml-2">{item.guests} guests</Text>
                </View>

                {item.name && (
                    <View className="flex-row items-center">
                        <Ionicons name="person-circle" size={16} color="#f49b33" />
                        <Text className="text-gray-300 ml-2">Contact: {item.name}</Text>
                    </View>
                )}

                {item.phone && (
                    <View className="flex-row items-center">
                        <Ionicons name="call" size={16} color="#f49b33" />
                        <Text className="text-gray-300 ml-2">{item.phone}</Text>
                    </View>
                )}
            </View>
        </View>
    );

    // Thống kê số booking hôm nay và tương lai
    const getBookingStats = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayBookings = bookings.filter(booking => {
            const bookingDate = new Date(booking.date);
            bookingDate.setHours(0, 0, 0, 0);
            return bookingDate.getTime() === today.getTime();
        }).length;

        const upcomingBookings = bookings.filter(booking => {
            const bookingDate = new Date(booking.date);
            bookingDate.setHours(0, 0, 0, 0);
            return bookingDate > today;
        }).length;

        return { todayBookings, upcomingBookings };
    };

    // Màn hình loading khi đang lấy dữ liệu
    if (loading) {
        return (
            <SafeAreaView className="flex-1 justify-center items-center bg-[#2b2b2b]">
                <Text className="text-white text-lg">Loading Bookings...</Text>
            </SafeAreaView>
        );
    }

    const stats = getBookingStats();

    return (
        <SafeAreaView className="flex-1 bg-[#2b2b2b]">
            <View className="flex-1 p-4">
                <Text className="text-2xl font-bold text-[#f49b33] mb-4">
                    Bookings Management
                </Text>

                {/* Stats */}
                <View className="flex-row mb-6">
                    <View className="bg-[#3b3b3b] p-4 rounded-lg flex-1 mr-2">
                        <Text className="text-gray-400 text-sm">Total Bookings</Text>
                        <Text className="text-white text-2xl font-bold">{bookings.length}</Text>
                    </View>
                    <View className="bg-[#3b3b3b] p-4 rounded-lg flex-1 ml-2">
                        <Text className="text-gray-400 text-sm">Today</Text>
                        <Text className="text-[#f49b33] text-2xl font-bold">{stats.todayBookings}</Text>
                    </View>
                </View>

                {bookings.length === 0 ? (
                    <View className="flex-1 justify-center items-center">
                        <Ionicons name="calendar-outline" size={64} color="#888" />
                        <Text className="text-gray-400 text-lg mt-4">No bookings found</Text>
                        <Text className="text-gray-500 text-center mt-2">
                            Bookings will appear here when customers make reservations
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={bookings}
                        renderItem={({ item }) => <BookingCard item={item} />}
                        keyExtractor={(item) => item.id}
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                tintColor="#f49b33"
                            />
                        }
                    />
                )}
            </View>
        </SafeAreaView>
    );
}
