/**
 * Home.jsx - Màn hình trang chủ của ứng dụng Dine Time
 * Hiển thị danh sách nhà hàng, banner quảng cáo và thông tin chào mừng
 * Cho phép người dùng xem và chọn nhà hàng để đặt bàn
 */

// Import các components và utilities cần thiết
import {
  View,
  Text,
  Image,
  Platform,
  ScrollView,
  ImageBackground,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";

// Import assets
import logo from "../../assets/images/dinetimelogo.png";
import banner from "../../assets/images/homeBanner.png";

// Import Firebase functions và config
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Home - Component màn hình trang chủ
 * Hiển thị danh sách nhà hàng được load từ Firestore
 * Có banner hero và phân loại nhà hàng theo "Special Discount" và "Our Restaurants"
 * @returns {JSX.Element} Màn hình trang chủ với danh sách nhà hàng
 */
export default function Home() {
  // Hook để điều hướng
  const router = useRouter();

  // State lưu trữ danh sách nhà hàng
  const [restaurants, setRestaurants] = useState([]);

  /**
   * temp - Function test để kiểm tra dữ liệu trong AsyncStorage
   * Lấy thông tin isGuest và userEmail để debug
   */
  const temp = async () => {
    const value = await AsyncStorage.getItem("isGuest");
    const email = await AsyncStorage.getItem("userEmail");
    console.log(value, email);
  };

  /**
   * renderItem - Function render mỗi item nhà hàng trong FlatList
   * @param {Object} item - Object chứa thông tin nhà hàng
   * @returns {JSX.Element} Card hiển thị thông tin nhà hàng
   */
  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => router.push(`/restaurant/${item.name}`)}
      className="bg-[#5f5f5f] max-h-64 max-w-xs flex justify-center rounded-lg p-4 mx-4 shadow-md"
    >
      {/* Hình ảnh nhà hàng */}
      <Image
        resizeMode="cover"
        source={{ uri: item.image }}
        className="h-28 mt-2 mb-1 rounded-lg"
      />

      {/* Tên nhà hàng */}
      <Text className="text-white text-lg font-bold mb-2">{item.name}</Text>

      {/* Địa chỉ nhà hàng */}
      <Text className="text-white text-base mb-2">{item.address}</Text>

      {/* Giờ mở cửa và đóng cửa */}
      <Text className="text-white text-base mb-2">
        Open: {item.opening} - Close: {item.closing}
      </Text>
    </TouchableOpacity>
  );

  /**
   * getRestaurants - Function lấy danh sách nhà hàng từ Firestore
   * Query collection "restaurants" và cập nhật state
   */
  const getRestaurants = async () => {
    const q = query(collection(db, "restaurants"));
    const res = await getDocs(q);

    // Duyệt qua từng document và thêm vào state
    res.forEach((item) => {
      setRestaurants((prev) => [...prev, item.data()]);
    });
  };

  // Effect chạy khi component mount
  useEffect(() => {
    getRestaurants(); // Load danh sách nhà hàng
    temp(); // Test function
  }, []);

  return (
    // SafeAreaView với padding khác nhau cho iOS và Android
    <SafeAreaView
      style={[
        { backgroundColor: "#2b2b2b" },
        Platform.OS == "android" && { paddingBottom: 55 },
        Platform.OS == "ios" && { paddingBottom: 20 },
      ]}
    >
      {/* Header chào mừng với logo */}
      <View className="flex items-center">
        <View className="bg-[#5f5f5f] w-11/12 rounded-lg shadow-lg justify-between items-center flex flex-row p-2">
          <View className="flex flex-row">
            <Text
              className={`text-base h-10
                ${Platform.OS == "ios" ? "pt-[8px]" : "pt-1"}
               align-middle text-white`}
            >
              {" "}
              Welcome to{" "}
            </Text>
            {/* Logo Dine Time */}
            <Image resizeMode="cover" className={"w-20 h-12"} source={logo} />
          </View>
        </View>
      </View>

      {/* ScrollView chính chứa tất cả nội dung */}
      <ScrollView stickyHeaderIndices={[0]}>
        {/* Banner hero với blur effect */}
        <ImageBackground
          resizeMode="cover"
          className="mb-4 w-full bg-[#2b2b2b] h-52 items-center justify-center"
          source={banner}
        >
          {/* BlurView overlay với text chính */}
          <BlurView
            intensity={Platform.OS === "android" ? 100 : 25}
            tint="dark"
            className="w-full p-4 shadow-lg"
          >
            <Text className="text-center text-3xl font-bold text-white">
              Dine with your loved ones
            </Text>
          </BlurView>
        </ImageBackground>

        {/* Section "Special Discount" */}
        <View className="p-4 bg-[#2b2b2b] flex-row items-center">
          <Text className="text-3xl text-white mr-2 font-semibold">
            Special Discount %
          </Text>
        </View>

        {/* FlatList hiển thị nhà hàng có khuyến mãi */}
        {restaurants.length > 0 ? (
          <FlatList
            data={restaurants}
            renderItem={renderItem}
            horizontal
            contentContainerStyle={{ padding: 16 }}
            showsHorizontalScrollIndicator={false}
            scrollEnabled={true}
          />
        ) : (
          // Loading indicator khi đang tải dữ liệu
          <ActivityIndicator animating color={"#fb9b33"} />
        )}

        {/* Section "Our Restaurants" */}
        <View className="p-4 bg-[#2b2b2b] flex-row items-center">
          <Text className="text-3xl text-[#fb9b33] mr-2 font-semibold">
            Our Restaurants
          </Text>
        </View>

        {/* FlatList hiển thị tất cả nhà hàng */}
        {restaurants.length > 0 ? (
          <FlatList
            data={restaurants}
            renderItem={renderItem}
            horizontal
            contentContainerStyle={{ padding: 16 }}
            showsHorizontalScrollIndicator={false}
            scrollEnabled={true}
          />
        ) : (
          // Loading indicator khi đang tải dữ liệu
          <ActivityIndicator animating color={"#fb9b33"} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
