/**
 * DatePickerComponent.jsx - Component chọn ngày đặt bàn
 * Cung cấp interface để người dùng chọn ngày đặt bàn
 * Xử lý khác nhau cho iOS và Android với DateTimePicker
 * Giới hạn chỉ cho phép chọn ngày trong vòng 7 ngày tới
 */

// Import các components cần thiết
import { View, Text, TouchableOpacity, Platform } from "react-native";
import React, { useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";

/**
 * DatePickerComponent - Component chọn ngày
 * @param {Date} date - Ngày hiện tại được chọn
 * @param {Function} setDate - Function để cập nhật ngày được chọn
 * @returns {JSX.Element} Component DatePicker với UI khác nhau cho iOS/Android
 */
const DatePickerComponent = ({ date, setDate }) => {
  // State kiểm soát hiển thị DatePicker (chỉ dành cho Android)
  const [show, setShow] = useState(false);

  /**
   * onChange - Xử lý khi người dùng thay đổi ngày
   * @param {Event} event - Event từ DateTimePicker
   * @param {Date} selectedDate - Ngày được chọn
   */
  const onChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShow(false); // Ẩn picker sau khi chọn (Android)
    setDate(currentDate); // Cập nhật ngày đã chọn
  };

  /**
   * handlePress - Xử lý khi người dùng nhấn vào button (Android)
   * Hiển thị DatePicker modal
   */
  const handlePress = () => {
    setShow(true);
  };

  return (
    <View className="flex flex-row">
      <TouchableOpacity
        onPress={handlePress}
        className={` rounded-lg text-white text-base ${Platform.OS === "android" && "px-2 py-1 justify-center bg-[#474747]"
          } `}
      >
        {/* Hiển thị cho Android - Button với text ngày */}
        {Platform.OS === "android" && (
          <Text className="px-2 py-1 bg-[#474747] text-white">
            {date.toLocaleDateString()}
          </Text>
        )}

        {/* DatePicker modal cho Android (hiển thị khi show = true) */}
        {Platform.OS === "android" && show && (
          <DateTimePicker
            accentColor="#f49b33"     // Màu accent (cam brand)
            textColor="#f49b33"       // Màu text
            value={date}              // Giá trị hiện tại
            mode="date"               // Chế độ chọn ngày
            onChange={onChange}       // Callback khi thay đổi
            display="default"         // Kiểu hiển thị mặc định
            minimumDate={new Date()}  // Ngày tối thiểu là hôm nay
            maximumDate={new Date(new Date().setDate(new Date().getDate() + 7))} // Tối đa 7 ngày tới
          />
        )}

        {/* DatePicker inline cho iOS (luôn hiển thị) */}
        {Platform.OS == "ios" && (
          <DateTimePicker
            accentColor="#f49b33"     // Màu accent (cam brand)
            textColor="#f49b33"       // Màu text
            value={date}              // Giá trị hiện tại
            mode="date"               // Chế độ chọn ngày
            onChange={onChange}       // Callback khi thay đổi
            display="default"         // Kiểu hiển thị mặc định
            minimumDate={new Date()}  // Ngày tối thiểu là hôm nay
            maximumDate={new Date(new Date().setDate(new Date().getDate() + 7))} // Tối đa 7 ngày tới
          />
        )}
      </TouchableOpacity>
    </View>
  );
};

export default DatePickerComponent;
