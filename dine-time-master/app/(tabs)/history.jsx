/**
 * history.jsx - Màn hình lịch sử đặt bàn
 * Hiển thị danh sách các lần đặt bàn của người dùng
 * Load dữ liệu từ Firestore và hiển thị theo định dạng card
 */

// Import các components và utilities cần thiết
import { View, Text, FlatList, Alert, TouchableOpacity } from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

// Import Firebase Firestore functions
import {
  collection,
  getDocs,
  getFirestore,
  query,
  where,
} from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * history - Component màn hình lịch sử đặt bàn
 * Query và hiển thị các booking của user từ Firestore
 * @returns {JSX.Element} Màn hình history với danh sách booking
 */
const history = () => {
  // States
  const [userEmail, setUserEmail] = useState(null);    // Email người dùng
  const [bookings, setBookings] = useState([]);        // Danh sách booking
  const [loading, setLoading] = useState(true);        // Trạng thái loading

  // Hooks
  const router = useRouter();
  const db = getFirestore();

  useEffect(() => {
    const fetchUserEmail = async () => {
      const email = await AsyncStorage.getItem("userEmail");
      setUserEmail(email);
    };

    fetchUserEmail();
  }, []);

  // Refresh data when tab is focused
  useFocusEffect(
    React.useCallback(() => {
      if (userEmail) {
        fetchBookings();
      }
    }, [userEmail])
  );

  const fetchBookings = async () => {
    if (userEmail) {
      try {
        setLoading(true);
        const bookingCollection = collection(db, "bookings");
        const bookingQuery = query(
          bookingCollection,
          where("email", "==", userEmail)
        );
        const bookingSnapshot = await getDocs(bookingQuery);

        const bookingList = bookingSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBookings(bookingList);
        console.log("Data is here:", bookingList, bookingSnapshot);
      } catch (error) {
        console.log(error);
        Alert.alert("Error", "Could not fetch bookings");
      }
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center bg-[#2b2b2b]">
        <Text>Loading....</Text>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView className="flex-1 bg-[#2b2b2b]">
      {userEmail ? (
        <View className="flex-1">
          <Text className="text-[#f49b33] text-xl font-bold p-4">
            Booking History
          </Text>
          {bookings.length === 0 ? (
            <View className="flex-1 justify-center items-center">
              <Text className="text-gray-400 text-lg">No bookings found</Text>
              <Text className="text-gray-500 text-center mt-2">
                Your booking history will appear here
              </Text>
            </View>
          ) : (
            <FlatList
              data={bookings}
              onRefresh={fetchBookings}
              refreshing={loading}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View className="p-4 mx-4 mb-3 bg-[#3b3b3b] rounded-lg">
                  <Text className="text-white font-bold text-lg mb-2">
                    {item?.restaurant?.name || "Unknown Restaurant"}
                  </Text>
                  <Text className="text-gray-300">📅 Date: {new Date(item.date).toLocaleDateString('vi-VN')}</Text>
                  <Text className="text-gray-300">⏰ Time: {item.slot}</Text>
                  <Text className="text-gray-300">👥 Guests: {item.guests}</Text>
                  <Text className="text-gray-300">📧 Email: {item.email}</Text>
                  {item.name && <Text className="text-gray-300">👤 Name: {item.name}</Text>}
                  {item.phone && <Text className="text-gray-300">📞 Phone: {item.phone}</Text>}
                </View>
              )}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          )}
        </View>
      ) : (
        <View className="flex-1 justify-center items-center">
          <Text className="text-white mb-4">
            Please sign in to view your booking history
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/signin")}
            className="p-2 my-2 bg-[#f49b33]  text-black rounded-lg mt-10"
          >
            <Text className="text-lg font-semibold text-center">Sign In</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

export default history;
