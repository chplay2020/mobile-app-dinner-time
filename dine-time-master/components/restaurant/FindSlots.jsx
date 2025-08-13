/**
 * FindSlots.jsx - Component tìm và đặt slot thời gian
 * Hiển thị các slot thời gian có sẵn cho đặt bàn
 * Xử lý flow đặt bàn với form thông tin khách hàng
 * Lưu booking vào Firestore database
 */

// Import các components và utilities cần thiết
import { View, Text, TouchableOpacity, Modal, TextInput } from "react-native";
import React, { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Import Firebase Firestore functions
import { addDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";

// Import form handling và validation
import { Formik } from "formik";
import Ionicons from "@expo/vector-icons/Ionicons";
import validationSchema from "../../utils/guestFormSchema";

/**
 * FindSlots - Component chính để tìm và đặt slot thời gian
 * @param {Date} date - Ngày được chọn
 * @param {number} selectedNumber - Số lượng khách được chọn
 * @param {Array} slots - Danh sách các slot thời gian có sẵn
 * @param {string} selectedSlot - Slot thời gian được chọn
 * @param {Function} setSelectedSlot - Function để cập nhật slot được chọn
 * @param {Object} restaurant - Thông tin nhà hàng
 * @returns {JSX.Element} Component hiển thị slots và form đặt bàn
 */
const FindSlots = ({
  date,
  selectedNumber,
  slots,
  selectedSlot,
  setSelectedSlot,
  restaurant,
}) => {
  // States để quản lý hiển thị các modal và form
  const [slotsVisible, setSlotsVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [formVisible, setFormVisible] = useState(false);

  /**
   * handlePress - Xử lý khi người dùng nhấn nút "Find Available Slots"
   * Hiển thị danh sách các slot thời gian có sẵn
   */
  const handlePress = () => {
    setSlotsVisible(!slotsVisible);
  };

  /**
   * handleBooking - Xử lý khi người dùng nhấn nút "Book Slot"
   * Kiểm tra trạng thái user (đã đăng nhập hay guest) và xử lý booking tương ứng
   * - Nếu đã đăng nhập: Tạo booking trực tiếp
   * - Nếu là guest: Hiển thị form để nhập thông tin
   */
  const handleBooking = async () => {
    const userEmail = await AsyncStorage.getItem("userEmail");
    const guestStatus = await AsyncStorage.getItem("isGuest");

    if (userEmail) {
      try {
        // Kiểm tra số lượng booking đã đặt cho slot này
        const bookingsQuery = query(
          collection(db, "bookings"),
          where("restaurant.name", "==", restaurant.name),
          where("slot", "==", selectedSlot),
          where("date", "==", date.toISOString())
        );
        const snapshot = await getDocs(bookingsQuery);
        const currentBookings = snapshot.docs.length;

        // Kiểm tra giới hạn số lượng slot theo seats của nhà hàng
        const maxSeats = restaurant.seats || 1;
        if (currentBookings >= maxSeats) {
          alert("Slot đã đầy, vui lòng chọn khung giờ khác!");
          return;
        }

        // Tạo booking mới cho user đã đăng nhập
        await addDoc(collection(db, "bookings"), {
          email: userEmail,
          slot: selectedSlot,
          date: date.toISOString(),
          guests: selectedNumber,
          restaurant: restaurant,
        });
        alert("Booking successfully Done!");
      } catch (error) {
        console.log(error);
      }
    } else if (guestStatus === "true") {
      // Nếu là guest user, hiển thị form để nhập thông tin
      setFormVisible(true);
      setModalVisible(true);
    }
  };

  /**
   * handleCloseModal - Đóng modal form guest
   */
  const handleCloseModal = () => {
    setModalVisible(false);
  };

  /**
   * handleSlotPress - Xử lý khi người dùng chọn một slot thời gian
   * @param {string} slot - Slot thời gian được chọn
   * Toggle selection: nếu đã chọn thì bỏ chọn, nếu chưa chọn thì chọn
   */
  const handleSlotPress = (slot) => {
    let prevSlot = selectedSlot;
    if (prevSlot == slot) {
      setSelectedSlot(null); // Bỏ chọn nếu click vào slot đã chọn
    } else {
      setSelectedSlot(slot); // Chọn slot mới
    }
  };

  /**
   * handleFormSubmit - Xử lý submit form thông tin guest
   * @param {Object} values - Object chứa fullName và phoneNumber từ form
   * Tạo booking với thông tin guest user
   */
  const handleFormSubmit = async (values) => {
    try {
      // Tạo booking với thông tin guest user
      await addDoc(collection(db, "bookings"), {
        ...values, // fullName và phoneNumber
        slot: selectedSlot,
        date: date.toISOString(),
        guests: selectedNumber,
        restaurant: restaurant,
      });

      alert("Booking successfully Done!");
      setModalVisible(false);
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <View className="flex-1">
      {/* Container cho các nút Find Slots và Book Slot */}
      <View className={`flex ${selectedSlot != null && "flex-row"} `}>
        {/* Nút Find Slots */}
        <View className={`${selectedSlot != null && "flex-1"}`}>
          <TouchableOpacity onPress={handlePress}>
            <Text className="text-center text-lg font-semibold bg-[#f49b33] p-2 my-3 mx-2 rounded-lg">
              Find Slots
            </Text>
          </TouchableOpacity>
        </View>

        {/* Nút Book Slot - chỉ hiện khi đã chọn slot */}
        {selectedSlot != null && (
          <View className="flex-1">
            <TouchableOpacity onPress={handleBooking}>
              <Text className="text-center text-white text-lg font-semibold bg-[#f49b33] p-2 my-3 mx-2 rounded-lg">
                Book Slot
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Danh sách slots - hiển thị khi slotsVisible = true */}
      {slotsVisible && (
        <View className="flex-wrap flex-row mx-2 p-2 bg-[#474747] rounded-lg">
          {/* Render từng slot thời gian */}
          {(Array.isArray(slots) ? slots : []).map((slot, index) => (
            <TouchableOpacity
              key={index}
              className={` m-2 p-4 bg-[#f49b33] rounded-lg items-center justify-center ${selectedSlot && selectedSlot !== slot ? "opacity-50" : ""
                }`}
              onPress={() => handleSlotPress(slot)}
              disabled={
                selectedSlot == slot || selectedSlot == null ? false : true
              }
            >
              <Text className="text-white font-bold">{slot}</Text>
            </TouchableOpacity>
          ))}

          {/* Thông báo khi không có slot nào */}
          {(!Array.isArray(slots) || slots.length === 0) && (
            <Text className="text-white text-center w-full">Không có slot nào</Text>
          )}
        </View>
      )}

      {/* Modal form cho guest user */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        style={{
          flex: 1,
          justifyContent: "flex-end",
          margin: 0,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
        }}
      >
        <View className="flex-1 bg-[#00000080] justify-end">
          <View className="bg-[#474747] mx-4 rounded-t-lg p-4 pb-6">
            {/* Form nhập thông tin guest user */}
            {formVisible && (
              <Formik
                initialValues={{ fullName: "", phoneNumber: "" }}
                validationSchema={validationSchema}
                onSubmit={handleFormSubmit}
              >
                {({
                  handleChange,
                  handleBlur,
                  handleSubmit,
                  values,
                  errors,
                  touched,
                }) => (
                  <View className="w-full">
                    {/* Nút đóng modal */}
                    <View>
                      <Ionicons
                        name="close-sharp"
                        size={30}
                        color={"#f49b33"}
                        onPress={handleCloseModal}
                      />
                    </View>

                    {/* Form field: Họ tên */}
                    <Text className="text-[#f49b33] mt-4 mb-2">Name</Text>
                    <TextInput
                      className="h-10 border border-white text-white rounded px-2"
                      onChangeText={handleChange("fullName")}
                      value={values.fullName}
                      onBlur={handleBlur("fullName")}
                    />

                    {/* Hiển thị lỗi validation cho tên */}
                    {touched.fullName && errors.fullName && (
                      <Text className="text-red-500 text-xs mb-2">
                        {errors.fullName}
                      </Text>
                    )}

                    {/* Form field: Số điện thoại */}
                    <Text className="text-[#f49b33] mt-4 mb-2">
                      Phone Number
                    </Text>
                    <TextInput
                      className="h-10 border border-white text-white rounded px-2"
                      onChangeText={handleChange("phoneNumber")}
                      value={values.phoneNumber}
                      onBlur={handleBlur("phoneNumber")}
                    />

                    {/* Hiển thị lỗi validation cho số điện thoại */}
                    {touched.phoneNumber && errors.phoneNumber && (
                      <Text className="text-red-500 text-xs mb-2">
                        {errors.phoneNumber}
                      </Text>
                    )}

                    {/* Nút Submit */}
                    <TouchableOpacity
                      onPress={handleSubmit}
                      className="p-2 my-2 bg-[#f49b33]  text-black rounded-lg mt-10"
                    >
                      <Text className="text-lg font-semibold text-center">
                        Submit
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </Formik>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default FindSlots;
