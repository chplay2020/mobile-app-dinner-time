// Import hooks và components cần thiết từ React Native và Expo
import { useRouter } from "expo-router";
import {
  Image,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
// Import assets hình ảnh
import logo from "../assets/images/dinetimelogo.png";
const entryImg = require("../assets/images/Frame.png");
// Import AsyncStorage để lưu trữ dữ liệu local
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Index - Component màn hình chính (Landing page)
 * Màn hình đầu tiên người dùng thấy khi mở app
 * Cung cấp các tùy chọn đăng ký, đăng nhập hoặc sử dụng như khách
 * @returns {JSX.Element} Màn hình welcome với các nút điều hướng
 */
export default function Index() {
  // Hook để điều hướng giữa các màn hình
  const router = useRouter();

  /**
   * handleGuest - Xử lý khi người dùng chọn sử dụng như khách
   * Lưu trạng thái guest vào AsyncStorage và điều hướng đến home
   */
  const handleGuest = async () => {
    // Đánh dấu người dùng đang sử dụng như khách
    await AsyncStorage.setItem("isGuest", "true");
    // Điều hướng đến màn hình home
    router.push("/home");
  };

  return (
    // SafeAreaView đảm bảo nội dung không bị che bởi notch hoặc status bar
    <SafeAreaView className={`bg-[#2b2b2b]`}>
      {/* ScrollView cho phép cuộn nội dung khi màn hình nhỏ */}
      <ScrollView contentContainerStyle={{ height: "100%" }}>
        {/* Container chính chứa logo và các nút */}
        <View className="m-2 flex justify-center items-center">
          {/* Logo của ứng dụng */}
          <Image source={logo} style={{ width: 300, height: 300 }} />

          {/* Container chứa các nút điều hướng */}
          <View className="w-3/4">
            {/* Nút Sign Up - đăng ký tài khoản mới */}
            <TouchableOpacity
              onPress={() => router.push("/signup")}
              className="p-2 my-2 bg-[#f49b33]  text-black rounded-lg "
            >
              <Text className="text-lg font-semibold text-center">Sign Up</Text>
            </TouchableOpacity>

            {/* Nút Guest User - sử dụng như khách không cần đăng ký */}
            <TouchableOpacity
              onPress={handleGuest}
              className="p-2 my-2 bg-[#2b2b2b] border border-[#f49b33] rounded-lg max-w-fit "
            >
              <Text className="text-lg font-semibold text-[#f49b33] text-center">
                Guest User
              </Text>
            </TouchableOpacity>
          </View>

          {/* Phần phân cách "or" */}
          <View>
            <View className="flex-row items-center justify-center my-4">
              <View className="border-b-2 border-[#f49b33] flex-1 h-0.5" />
              <Text className="text-white font-semibold mx-4">or</Text>
              <View className="border-b-2 border-[#f49b33] flex-1 h-0.5" />
            </View>

            {/* Nút Sign In - dành cho người dùng đã có tài khoản */}
            <TouchableOpacity
              className="flex flex-row justify-center items-center"
              onPress={() => router.push("/signin")}
            >
              <Text className="text-white font-semibold">Already a User? </Text>
              <Text className="text-base font-semibold underline text-[#f49b33]">
                Sign in
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Hình ảnh minh họa ở phần dưới màn hình */}
        <View className="flex-1">
          <Image
            source={entryImg}
            className="w-full h-full"
            resizeMode="contain"
          />
        </View>

        {/* Cấu hình status bar */}
        <StatusBar barStyle={"light-content"} backgroundColor={"#2b2b2b"} />
      </ScrollView>
    </SafeAreaView>
  );
}
