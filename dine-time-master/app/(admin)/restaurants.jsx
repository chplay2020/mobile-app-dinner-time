// ================== Quản lý Nhà Hàng (Restaurants Management) ==================
// Chức năng: CRUD nhà hàng (thêm / sửa / xóa), hiển thị danh sách.
// Sử dụng Firestore làm backend lưu trữ dữ liệu.
// ===============================================================================
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Alert,
    Modal,
    TextInput,
    ScrollView
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from '@expo/vector-icons';
import {
    collection,
    getDocs,
    doc,
    deleteDoc,
    updateDoc,
    getFirestore,
    setDoc
} from "firebase/firestore";

export default function RestaurantsManagement() {
    const [restaurants, setRestaurants] = useState([]); // Danh sách nhà hàng
    const [loading, setLoading] = useState(true); // Trạng thái tải dữ liệu ban đầu
    const [modalVisible, setModalVisible] = useState(false); // Hiển thị modal thêm/sửa
    const [editingRestaurant, setEditingRestaurant] = useState(null); // Nhà hàng đang sửa (null = thêm mới)
    const [formData, setFormData] = useState({ // Dữ liệu form
        name: '',
        address: '',
        seats: '',
        opening: '',
        closing: '',
        image: ''
    });
    const db = getFirestore(); // Tham chiếu Firestore

    useEffect(() => {
        fetchRestaurants(); // Load danh sách khi mount
    }, []);

    // Lấy danh sách tất cả nhà hàng
    const fetchRestaurants = async () => {
        try {
            const restaurantsSnapshot = await getDocs(collection(db, "restaurants"));
            const restaurantsList = restaurantsSnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            setRestaurants(restaurantsList);
        } catch (error) {
            console.log("Error fetching restaurants:", error);
            Alert.alert("Error", "Could not fetch restaurants");
        } finally {
            setLoading(false);
        }
    };

    // Xác nhận xóa nhà hàng
    const handleDelete = (restaurant) => {
        Alert.alert(
            "Delete Restaurant",
            `Are you sure you want to delete "${restaurant.name}"?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => deleteRestaurant(restaurant.id)
                }
            ]
        );
    };

    // Thực hiện xóa nhà hàng khỏi Firestore
    const deleteRestaurant = async (restaurantId) => {
        try {
            await deleteDoc(doc(db, "restaurants", restaurantId));
            fetchRestaurants(); // Refresh list
            Alert.alert("Success", "Restaurant deleted successfully");
        } catch (error) {
            console.log("Error deleting restaurant:", error);
            Alert.alert("Error", "Could not delete restaurant");
        }
    };

    // Mở modal chỉnh sửa nhà hàng
    const handleEdit = (restaurant) => {
        setEditingRestaurant(restaurant);
        setFormData({
            name: restaurant.name,
            address: restaurant.address,
            seats: restaurant.seats.toString(),
            opening: restaurant.opening,
            closing: restaurant.closing,
            image: restaurant.image || ''
        });
        setModalVisible(true);
    };

    // Chuẩn bị form cho thêm mới
    const handleAdd = () => {
        setEditingRestaurant(null);
        setFormData({
            name: '',
            address: '',
            seats: '',
            opening: '',
            closing: '',
            image: ''
        });
        setModalVisible(true);
    };

    // Lưu dữ liệu form (thêm mới hoặc cập nhật)
    const handleSave = async () => {
        if (!formData.name || !formData.address || !formData.seats) {
            Alert.alert("Error", "Please fill in all required fields");
            return;
        }

        try {
            // Helper: chuẩn hóa & tạo list slot mỗi 1 giờ giữa opening và closing
            const generateHourlySlots = (startStr, endStr) => {
                if (!startStr || !endStr) return [];
                // Kỳ vọng định dạng HH:MM
                const [sh, sm] = startStr.split(":").map(Number);
                const [eh, em] = endStr.split(":").map(Number);
                if (isNaN(sh) || isNaN(sm) || isNaN(eh) || isNaN(em)) return [];
                const slots = [];
                const start = new Date(0, 0, 0, sh, sm, 0, 0);
                const end = new Date(0, 0, 0, eh, em, 0, 0);
                // Nếu closing <= opening -> không tạo
                if (end <= start) return [];
                let cursor = new Date(start);
                while (cursor < end) { // closing là exclusive
                    const hh = cursor.getHours().toString().padStart(2, '0');
                    const mm = cursor.getMinutes().toString().padStart(2, '0');
                    slots.push(`${hh}:${mm}`);
                    cursor.setHours(cursor.getHours() + 1); // tăng 1 giờ
                }
                return slots;
            };

            const restaurantData = {
                name: formData.name,
                address: formData.address,
                seats: parseInt(formData.seats),
                opening: formData.opening,
                closing: formData.closing,
                image: formData.image || "https://images.pexels.com/photos/1581384/pexels-photo-1581384.jpeg"
            };

            if (editingRestaurant) {
                // Update nhà hàng đã tồn tại
                await updateDoc(doc(db, "restaurants", editingRestaurant.id), restaurantData);
                Alert.alert("Success", "Restaurant updated successfully");
            } else {
                // Tạo id tăng dần theo số lượng hiện tại để giữ pattern restaurant_X
                const restaurantsCol = collection(db, "restaurants");
                const countSnapshot = await getDocs(restaurantsCol);
                const newIndex = countSnapshot.size + 1; // đơn giản; không xử lý race condition phức tạp
                const restaurantId = `restaurant_${newIndex}`;
                await setDoc(doc(restaurantsCol, restaurantId), restaurantData);

                // Tạo slots chọn giờ tự động nếu có opening & closing
                const autoSlots = generateHourlySlots(formData.opening, formData.closing);
                if (autoSlots.length > 0) {
                    const slotsCol = collection(db, "slots");
                    const slotDocId = `slot_${newIndex}`; // giữ đồng bộ index
                    await setDoc(doc(slotsCol, slotDocId), {
                        restaurantRef: `/restaurants/${restaurantId}`,
                        slot: autoSlots
                    });
                }
                Alert.alert("Success", `Restaurant added successfully${formData.opening && formData.closing ? ' & slots generated' : ''}`);
            }

            setModalVisible(false);
            fetchRestaurants(); // Refresh list
        } catch (error) {
            console.log("Error saving restaurant:", error);
            Alert.alert("Error", "Could not save restaurant");
        }
    };

    // Component hiển thị 1 nhà hàng
    const RestaurantCard = ({ item }) => (
        <View className="bg-[#3b3b3b] p-4 rounded-lg mb-3">
            <View className="flex-row justify-between items-start mb-2">
                <Text className="text-white font-bold text-lg flex-1">{item.name}</Text>
                <View className="flex-row">
                    <TouchableOpacity
                        onPress={() => handleEdit(item)}
                        className="mr-3"
                    >
                        <Ionicons name="pencil" size={20} color="#f49b33" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(item)}>
                        <Ionicons name="trash" size={20} color="#ff6b6b" />
                    </TouchableOpacity>
                </View>
            </View>

            <Text className="text-gray-400 mb-1">📍 {item.address}</Text>
            <Text className="text-gray-400 mb-1">👥 {item.seats} seats</Text>
            <Text className="text-gray-400">
                🕐 {item.opening} - {item.closing}
            </Text>
        </View>
    );

    // Màn hình loading ban đầu
    if (loading) {
        return (
            <SafeAreaView className="flex-1 justify-center items-center bg-[#2b2b2b]">
                <Text className="text-white text-lg">Loading Restaurants...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-[#2b2b2b]">
            <View className="flex-1 p-4">
                <View className="flex-row justify-between items-center mb-6">
                    <Text className="text-2xl font-bold text-[#f49b33]">
                        Restaurants ({restaurants.length})
                    </Text>
                    <TouchableOpacity
                        onPress={handleAdd}
                        className="bg-[#f49b33] p-3 rounded-lg"
                    >
                        <Ionicons name="add" size={24} color="#2b2b2b" />
                    </TouchableOpacity>
                </View>

                <FlatList
                    data={restaurants}
                    renderItem={({ item }) => <RestaurantCard item={item} />}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
                />

                {/* Modal thêm / sửa nhà hàng */}
                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <View className="flex-1 justify-center items-center bg-black/50">
                        <View className="bg-[#2b2b2b] p-6 rounded-lg w-11/12 max-h-4/5">
                            <Text className="text-[#f49b33] text-xl font-bold mb-4">
                                {editingRestaurant ? 'Edit Restaurant' : 'Add Restaurant'}
                            </Text>

                            <ScrollView>
                                <Text className="text-white mb-2">Restaurant Name *</Text>
                                <TextInput
                                    className="bg-[#3b3b3b] text-white p-3 rounded mb-4"
                                    value={formData.name}
                                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                                    placeholder="Enter restaurant name"
                                    placeholderTextColor="#888"
                                />

                                <Text className="text-white mb-2">Address *</Text>
                                <TextInput
                                    className="bg-[#3b3b3b] text-white p-3 rounded mb-4"
                                    value={formData.address}
                                    onChangeText={(text) => setFormData({ ...formData, address: text })}
                                    placeholder="Enter address"
                                    placeholderTextColor="#888"
                                    multiline
                                />

                                <Text className="text-white mb-2">Number of Seats *</Text>
                                <TextInput
                                    className="bg-[#3b3b3b] text-white p-3 rounded mb-4"
                                    value={formData.seats}
                                    onChangeText={(text) => setFormData({ ...formData, seats: text })}
                                    placeholder="Enter number of seats"
                                    placeholderTextColor="#888"
                                    keyboardType="numeric"
                                />

                                <Text className="text-white mb-2">Opening Time</Text>
                                <TextInput
                                    className="bg-[#3b3b3b] text-white p-3 rounded mb-4"
                                    value={formData.opening}
                                    onChangeText={(text) => setFormData({ ...formData, opening: text })}
                                    placeholder="HH:MM (e.g., 10:00)"
                                    placeholderTextColor="#888"
                                />

                                <Text className="text-white mb-2">Closing Time</Text>
                                <TextInput
                                    className="bg-[#3b3b3b] text-white p-3 rounded mb-4"
                                    value={formData.closing}
                                    onChangeText={(text) => setFormData({ ...formData, closing: text })}
                                    placeholder="HH:MM (e.g., 22:00)"
                                    placeholderTextColor="#888"
                                />

                                <Text className="text-white mb-2">Image URL</Text>
                                <TextInput
                                    className="bg-[#3b3b3b] text-white p-3 rounded mb-6"
                                    value={formData.image}
                                    onChangeText={(text) => setFormData({ ...formData, image: text })}
                                    placeholder="Enter image URL (optional)"
                                    placeholderTextColor="#888"
                                />
                            </ScrollView>

                            <View className="flex-row justify-end">
                                <TouchableOpacity
                                    onPress={() => setModalVisible(false)}
                                    className="bg-gray-600 px-4 py-2 rounded mr-3"
                                >
                                    <Text className="text-white">Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={handleSave}
                                    className="bg-[#f49b33] px-4 py-2 rounded"
                                >
                                    <Text className="text-[#2b2b2b] font-semibold">Save</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            </View>
        </SafeAreaView>
    );
}
