/**
 * [restaurant].jsx - Màn hình chi tiết nhà hàng (Dynamic Route)
 * Hiển thị thông tin chi tiết nhà hàng bao gồm:
 * - Carousel hình ảnh nhà hàng
 * - Thông tin địa chỉ, giờ mở cửa
 * - Form chọn ngày, số lượng khách
 * - Danh sách slot thời gian có sẵn để đặt bàn
 */

// Import các components và utilities cần thiết
import {
  View,
  Text,
  Platform,
  ScrollView,
  FlatList,
  Dimensions,
  Image,
  Linking,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

// Import Firebase Firestore functions
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";

// Import icon và components
import Ionicons from "@expo/vector-icons/Ionicons";
import DatePickerComponent from "../../components/restaurant/DatePickerComponent";
import GuestPickerComponent from "../../components/restaurant/GuestPickerComponent";
import FindSlots from "../../components/restaurant/FindSlots";

/**
 * Restaurant - Component màn hình chi tiết nhà hàng
 * Sử dụng dynamic routing để nhận tên nhà hàng từ URL params
 * Load và hiển thị thông tin chi tiết nhà hàng từ Firestore
 * @returns {JSX.Element} Màn hình chi tiết nhà hàng với carousel và form đặt bàn
 */
export default function Restaurant() {
  // Lấy tên nhà hàng từ URL params
  const { restaurant } = useLocalSearchParams();

  // Refs và dimensions
  const flatListRef = useRef(null);
  const windowWidth = Dimensions.get("window").width; // Lấy chiều rộng cửa sổ app (không bao gồm system UI)

  // States cho carousel
  const [currentIndex, setCurrentIndex] = useState(0);

  // States cho dữ liệu nhà hàng
  const [restaurantData, setRestaurantData] = useState({});
  const [carouselData, setCarouselData] = useState({});
  const [slotsData, setSlotsData] = useState({});

  // States cho form đặt bàn
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedNumber, setSelectedNumber] = useState(2);
  const [date, setDate] = useState(new Date());

  /**
   * handleNextImage - Xử lý chuyển đến hình tiếp theo trong carousel
   * Tự động quay về hình đầu tiên khi đến hình cuối
   */
  const handleNextImage = () => {
    const carouselLength = carouselData[0]?.images.length; // dùng ?. để tránh lỗi nếu carouselData chưa có dữ liệu
    if (currentIndex < carouselLength - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      flatListRef.current.scrollToIndex({ index: nextIndex, animated: true });
    }

    if (currentIndex == carouselLength - 1) {
      const nextIndex = 0;
      setCurrentIndex(nextIndex);
      flatListRef.current.scrollToIndex({ index: nextIndex, animated: true });
    }
  };

  /**
   * handlePrevImage - Xử lý chuyển đến hình trước trong carousel
   * Tự động quay về hình cuối khi ở hình đầu tiên
   */
  const handlePrevImage = () => {
    const carouselLength = carouselData[0]?.images.length;
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      setCurrentIndex(prevIndex);
      flatListRef.current.scrollToIndex({ index: prevIndex, animated: true });
    }

    if (currentIndex == 0) {
      const prevIndex = carouselLength - 1;
      setCurrentIndex(prevIndex);
      flatListRef.current.scrollToIndex({ index: prevIndex, animated: true });
    }
  };

  /**
   * carouselItem - Component render mỗi item trong carousel
   * @param {Object} item - URL hình ảnh
   * @returns {JSX.Element} Item carousel với hình ảnh và controls
   */
  const carouselItem = ({ item }) => {
    return (
      <View style={{ width: windowWidth - 2 }} className="h-64 relative">
        {/* Nút chuyển hình tiếp theo */}
        <View
          style={{
            position: "absolute",
            top: "50%",
            backgroundColor: "rgba(0,0,0,0.6)",
            borderRadius: 50,
            padding: 5,
            zIndex: 10,
            right: "6%",
          }}
        >
          <Ionicons
            onPress={handleNextImage}
            name="arrow-forward"
            size={24}
            color="white"
          />
        </View>

        {/* Nút chuyển hình trước */}
        <View
          style={{
            position: "absolute",
            top: "50%",
            backgroundColor: "rgba(0,0,0,0.6)",
            borderRadius: 50,
            padding: 5,
            zIndex: 10,
            left: "2%",
          }}
        >
          <Ionicons
            onPress={handlePrevImage}
            name="arrow-back"
            size={24}
            color="white"
          />
        </View>

        {/* Dots indicator cho carousel */}
        <View
          style={{
            position: "absolute",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "row",
            left: "50%",
            transform: [{ translateX: -50 }],
            zIndex: 10,
            bottom: 15,
          }}
        >
          {/* Render dots tương ứng với số lượng hình */}
          {carouselData[0].images?.map((_, i) => (
            <View
              key={i}
              className={`bg-white h-2 w-2 ${i == currentIndex && "h-3 w-3"
                } p-1 mx-1 rounded-full`}
            />
          ))}
        </View>

        {/* Hình ảnh chính */}
        <Image
          source={{ uri: item }}
          style={{
            opacity: 0.5,
            backgroundColor: "black",
            marginRight: 20,
            marginLeft: 5,
            borderRadius: 25,
          }}
          className="h-64"
        />
      </View>
    );
  };

  /**
   * getRestaurantData - Function lấy dữ liệu nhà hàng từ Firestore
   * Bao gồm: thông tin nhà hàng, carousel images, và slots thời gian
   */
  const getRestaurantData = async () => {
    try {
      // Query nhà hàng theo tên
      const restaurantQuery = query(
        collection(db, "restaurants"),
        where("name", "==", restaurant)
      );
      const restaurantSnapshot = await getDocs(restaurantQuery);

      if (restaurantSnapshot.empty) {
        console.log("No matching restaurant found");
        return;
      }

      // Duyệt qua các document tìm được
      for (const doc of restaurantSnapshot.docs) {
        const restaurantData = doc.data();
        setRestaurantData(restaurantData);

        // Tạo reference ID để query carousel và slots
        const ref_id = `/restaurants/restaurant_${doc.id.split('_').pop()}`;

        // Query carousel images
        const carouselQuery = query(
          collection(db, "carousel"),
          where("res_id", "==", ref_id)
        );
        const carouselSnapshot = await getDocs(carouselQuery);
        const carouselImages = [];

        if (carouselSnapshot.empty) {
          console.log("No matching carousel found");
        } else {
          // Lấy dữ liệu carousel images
          carouselSnapshot.forEach((carouselDoc) => {
            carouselImages.push(carouselDoc.data());
          });
        }
        setCarouselData(carouselImages);

        // Query slots thời gian
        const slotsQuery = query(
          collection(db, "slots"),
          where("restaurantRef", "==", ref_id)
        );
        const slotsSnapshot = await getDocs(slotsQuery);
        const slots = [];

        if (slotsSnapshot.empty) {
          console.log("No matching slots found");
        } else {
          // Lấy dữ liệu slots
          slotsSnapshot.forEach((slotDoc) => {
            slots.push(slotDoc.data());
          });
        }
        setSlotsData(slots[0]?.slot || []);
      }
    } catch (error) {
      console.log("Error fetching data", error);
    }
  };

  /**
   * handleLocation - Mở Google Maps để chỉ đường đến nhà hàng
   * Sử dụng Linking API để mở ứng dụng Maps bên ngoài
   */
  const handleLocation = async () => {
    if (!restaurantData?.address) {
      console.log("No address found for this restaurant");
      return;
    }
    // Encode địa chỉ để truyền vào URL
    const encodedAddress = encodeURIComponent(restaurantData.address);
    // URL Google Maps chỉ đường đến địa chỉ
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      console.log("Don't know how to open URL", url);
    }
  };

  // Effect load dữ liệu khi component mount
  useEffect(() => {
    getRestaurantData();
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
      <ScrollView className="h-full">
        {/* Header với tên nhà hàng */}
        <View className="flex-1 my-2 p-2">
          <Text className="text-xl text-[#f49b33] mr-2 font-semibold">
            {restaurant}
          </Text>
          <View className="border-b border-[#f49b33]" />
        </View>

        {/* Carousel hình ảnh nhà hàng */}
        <View className="h-64 max-w-[98%] mx-2 rounded-[25px]">
          <FlatList
            ref={flatListRef}
            data={carouselData[0]?.images}
            renderItem={carouselItem}
            horizontal
            scrollEnabled={false}
            showsHorizontalScrollIndicator={false}
            style={{ borderRadius: 25 }}
          />
        </View>

        {/* Thông tin địa chỉ với link chỉ đường */}
        <View className="flex-1 flex-row mt-2 p-2">
          <Ionicons name="location-sharp" size={24} color="#f49b33" />
          <Text className="max-w-[75%] text-white">
            {restaurantData?.address} |{"  "}
            <Text
              onPress={handleLocation}
              className="underline flex items-center mt-1 text-[#f49b33] italic font-semibold"
            >
              Get Direction
            </Text>
          </Text>
        </View>

        {/* Thông tin giờ mở cửa */}
        <View className="flex-1 flex-row p-2">
          <Ionicons name="time" size={20} color="#f49b33" />
          <Text className="max-w-[75%] mx-2 font-semibold text-white">
            {restaurantData?.opening} - {restaurantData?.closing}
          </Text>
        </View>

        {/* Form chọn ngày và số lượng khách */}
        <View className="flex-1 border m-2 p-2 border-[#f49b33] rounded-lg">
          {/* Date Picker */}
          <View className="flex-1 flex-row m-2 p-2 justify-end items-center">
            <View className="flex-1 flex-row">
              <Ionicons name="calendar" size={20} color="#f49b33" />
              <Text className="text-white mx-2 text-base">
                Select booking date
              </Text>
            </View>
            <DatePickerComponent date={date} setDate={setDate} />
          </View>

          {/* Guest Number Picker */}
          <View className="flex-1 flex-row bg-[#474747] rounded-lg  m-2 p-2 justify-end items-center">
            <View className="flex-1 flex-row">
              <Ionicons name="people" size={20} color="#f49b33" />
              <Text className="text-white mx-2 text-base">
                Select number of guests
              </Text>
            </View>
            <GuestPickerComponent
              selectedNumber={selectedNumber}
              setSelectedNumber={setSelectedNumber}
            />
          </View>
        </View>

        {/* Component hiển thị và chọn slots thời gian */}
        <View className="flex-1">
          <FindSlots
            restaurant={restaurantData}
            date={date}
            selectedNumber={selectedNumber}
            slots={Array.isArray(slotsData) ? slotsData : []}
            selectedSlot={selectedSlot}
            setSelectedSlot={setSelectedSlot}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
