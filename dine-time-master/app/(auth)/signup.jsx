/**
 * Signup.jsx - Màn hình đăng ký tài khoản mới
 * Cho phép người dùng tạo tài khoản mới bằng email và password
 * Sử dụng Firebase Authentication và Firestore để lưu thông tin user
 */

// Import các components và utilities cần thiết
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  TextInput,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";

// Import Firebase Authentication functions
import { createUserWithEmailAndPassword, getAuth } from "firebase/auth";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";

// Import assets
import logo from "../../assets/images/dinetimelogo.png";
const entryImg = require("../../assets/images/Frame.png");

// Import form handling và validation
import { Formik } from "formik";
import validationSchema from "../../utils/authSchema";

// Import Firestore functions
import { doc, getFirestore, setDoc } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Signup - Component màn hình đăng ký
 * Xử lý form đăng ký với validation và Firebase Authentication
 * @returns {JSX.Element} Màn hình đăng ký với form và các tùy chọn
 */
const Signup = () => {
  // Hooks
  const router = useRouter();
  const auth = getAuth();
  const db = getFirestore();

  /**
   * handleGuest - Xử lý khi người dùng chọn sử dụng như khách
   * Đánh dấu trạng thái guest và điều hướng đến home
   */
  const handleGuest = async () => {
    await AsyncStorage.setItem("isGuest", "true");
    router.push("/home");
  };

  /**
   * handleSignup - Xử lý đăng ký tài khoản mới
   * @param {Object} values - Object chứa email và password từ form
   */
  const handleSignup = async (values) => {
    try {
      // Tạo user mới với Firebase Auth và tự động kiểm tra email đã tồn tại
      const userCredentials = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      const user = userCredentials.user;

      // Lưu thông tin user vào Firestore
      await setDoc(doc(db, "users", user.uid), {
        email: values.email,
        createdAt: new Date(),
      });

      // Lưu thông tin user vào AsyncStorage
      await AsyncStorage.setItem("userEmail", values.email);
      await AsyncStorage.setItem("isGuest", "false");

      // Điều hướng đến home sau khi đăng ký thành công
      router.push("/home");
    } catch (error) {
      // Xử lý các lỗi đăng ký
      if (error.code === "auth/email-already-in-use") { // auth/email-already-in-use là mã lỗi khi email đã được sử dụng (mặc định trong firebase auth)
        Alert.alert(
          "Signup Failed!",
          "This email address is already in use. Please use a different email.",
          [{ text: "OK" }]
        );
      } else {
        Alert.alert(
          "Signup Error",
          "An unexpected error occurred. Please try again later.",
          [{ text: "OK" }]
        );
      }
    }
  };
  return (
    // SafeAreaView với background màu tối
    <SafeAreaView className={`bg-[#2b2b2b]`}>
      <ScrollView contentContainerStyle={{ height: "100%" }}>
        {/* Container chính */}
        <View className="m-2 flex justify-center items-center">
          {/* Logo và tiêu đề */}
          <Image source={logo} style={{ width: 200, height: 100 }} />
          <Text className="text-lg text-center text-white  font-bold mb-10">
            Let's get you started
          </Text>

          {/* Form đăng ký */}
          <View className="w-5/6">
            <Formik
              initialValues={{ email: "", password: "" }}
              validationSchema={validationSchema}
              onSubmit={handleSignup}
            >
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                values,
                errors,
                touched, // touched là object chứa trạng thái đã click vào field hay chưa (thuộc Formik)
              }) => (
                <View className="w-full">
                  {/* Trường nhập Email */}
                  <Text className="text-[#f49b33] mt-4 mb-2">Email</Text>
                  <TextInput
                    className="h-10 border border-white text-white rounded px-2"
                    keyboardType="email-address"
                    onChangeText={handleChange("email")}
                    value={values.email}
                    onBlur={handleBlur("email")}
                  />

                  {/* Hiển thị lỗi email */}
                  {touched.email && errors.email && (
                    <Text className="text-red-500 text-xs mb-2">
                      {errors.email}
                    </Text>
                  )}

                  {/* Trường nhập Password */}
                  <Text className="text-[#f49b33] mt-4 mb-2">Password</Text>
                  <TextInput
                    className="h-10 border border-white text-white rounded px-2"
                    secureTextEntry
                    onChangeText={handleChange("password")}
                    value={values.password}
                    onBlur={handleBlur("password")}
                  />

                  {/* Hiển thị lỗi password */}
                  {touched.password && errors.password && (
                    <Text className="text-red-500 text-xs mb-2">
                      {errors.password}
                    </Text>
                  )}

                  {/* Nút Submit */}
                  <TouchableOpacity
                    onPress={handleSubmit}
                    className="p-2 my-2 bg-[#f49b33]  text-black rounded-lg mt-10"
                  >
                    <Text className="text-lg font-semibold text-center">
                      Sign Up
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </Formik>

            {/* Các tùy chọn khác */}
            <View className="flex justify-center items-center">
              {/* Link đến màn hình Sign In */}
              <TouchableOpacity
                className="flex flex-row justify-center mt-5 p-2 items-center"
                onPress={() => router.push("/signin")}
              >
                <Text className="text-white font-semibold">
                  Already a User?{" "}
                </Text>
                <Text className="text-base font-semibold underline text-[#f49b33]">
                  Sign in
                </Text>
              </TouchableOpacity>

              {/* Phân cách "or" */}
              <Text className="text-center text-base  font-semibold mb-4 text-white">
                <View className="border-b-2 border-[#f49b33] p-2 mb-1 w-24" />{" "}
                or{" "}
                <View className="border-b-2 border-[#f49b33] p-2 mb-1 w-24" />
              </Text>

              {/* Nút Guest User */}
              <TouchableOpacity
                className="flex flex-row justify-center mb-5 p-2 items-center"
                onPress={handleGuest}
              >
                <Text className="text-white font-semibold">Be a</Text>
                <Text className="text-base font-semibold underline text-[#f49b33]">
                  {" "}
                  Guest User
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Hình ảnh minh họa */}
        <View className="flex-1">
          <Image
            source={entryImg}
            className="w-full h-full"
            resizeMode="contain"
          />
        </View>

        {/* Cấu hình Status Bar */}
        <StatusBar barStyle={"light-content"} backgroundColor={"#2b2b2b"} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default Signup;
