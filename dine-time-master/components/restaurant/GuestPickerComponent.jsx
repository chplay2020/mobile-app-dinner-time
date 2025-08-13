/**
 * GuestPickerComponent.jsx - Component chọn số lượng khách
 * Cung cấp interface để người dùng tăng/giảm số lượng khách đặt bàn
 * Giới hạn từ 1 đến 12 khách
 */

// Import các components cần thiết
import { View, Text, TouchableOpacity } from "react-native";
import React from "react";

/**
 * GuestPickerComponent - Component chọn số lượng khách
 * @param {number} selectedNumber - Số lượng khách hiện tại được chọn
 * @param {Function} setSelectedNumber - Function để cập nhật số lượng khách
 * @returns {JSX.Element} Component picker với nút tăng/giảm
 */
const GuestPickerComponent = ({ selectedNumber, setSelectedNumber }) => {
  /**
   * decrement - Giảm số lượng khách (tối thiểu 1)
   */
  const decrement = () => {
    if (selectedNumber > 1) setSelectedNumber(selectedNumber - 1);
  };

  /**
   * increment - Tăng số lượng khách (tối đa 12)
   */
  const increment = () => {
    if (selectedNumber < 12) setSelectedNumber(selectedNumber + 1);
  };

  return (
    <View className="flex flex-row items-center rounded-lg text-white text-base">
      {/* Nút giảm số lượng */}
      <TouchableOpacity onPress={decrement} className="rounded">
        <Text className="text-white text-lg border border-[#f49b33] rounded-l-lg px-3">
          -
        </Text>
      </TouchableOpacity>

      {/* Hiển thị số lượng hiện tại */}
      <Text className="px-3 text-white bg-[#474747] border border-[#474747] text-lg">
        {selectedNumber}
      </Text>

      {/* Nút tăng số lượng */}
      <TouchableOpacity onPress={increment} className="rounded">
        <Text className="text-white text-lg border border-[#f49b33] rounded-r-lg px-3">
          +
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default GuestPickerComponent;
