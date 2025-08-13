// ================== Quản lý Người Dùng (Users Management) ==================
// Chức năng: xem danh sách user, cấp / thu hồi quyền admin, xóa user thường.
// Dữ liệu lấy từ collection 'users' trong Firestore.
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
    updateDoc,
    deleteDoc,
    getFirestore,
    orderBy,
    query
} from "firebase/firestore";

export default function UsersManagement() {
    const [users, setUsers] = useState([]); // Danh sách user
    const [loading, setLoading] = useState(true); // Trạng thái tải dữ liệu ban đầu
    const [refreshing, setRefreshing] = useState(false); // Trạng thái pull refresh
    const db = getFirestore(); // Firestore instance

    useEffect(() => {
        fetchUsers(); // Tải danh sách user khi mount
    }, []);

    // Lấy danh sách user, sắp xếp theo createdAt mới nhất
    const fetchUsers = async () => {
        try {
            const usersQuery = query(
                collection(db, "users"),
                orderBy("createdAt", "desc")
            );
            const usersSnapshot = await getDocs(usersQuery);
            const usersList = usersSnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            setUsers(usersList);
        } catch (error) {
            console.log("Error fetching users:", error);
            Alert.alert("Error", "Could not fetch users");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Hàm được gọi khi kéo refresh
    const onRefresh = () => {
        setRefreshing(true);
        fetchUsers();
    };

    // Xác nhận chuyển đổi quyền admin cho user
    const toggleAdminStatus = (user) => {
        const action = user.isAdmin ? "remove admin privileges from" : "grant admin privileges to";
        Alert.alert(
            "Change Admin Status",
            `Are you sure you want to ${action} ${user.email}?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Confirm",
                    onPress: () => updateAdminStatus(user.id, !user.isAdmin)
                }
            ]
        );
    };

    // Cập nhật cờ isAdmin trong Firestore
    const updateAdminStatus = async (userId, isAdmin) => {
        try {
            await updateDoc(doc(db, "users", userId), {
                isAdmin: isAdmin
            });
            fetchUsers(); // Refresh list
            Alert.alert("Success", `Admin status updated successfully`);
        } catch (error) {
            console.log("Error updating admin status:", error);
            Alert.alert("Error", "Could not update admin status");
        }
    };

    // Kiểm tra & xác nhận xóa user (không cho xóa admin)
    const deleteUser = (user) => {
        if (user.isAdmin) {
            Alert.alert("Error", "Cannot delete admin users");
            return;
        }

        Alert.alert(
            "Delete User",
            `Are you sure you want to delete ${user.email}?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => confirmDeleteUser(user.id)
                }
            ]
        );
    };

    // Thực hiện xóa user theo id
    const confirmDeleteUser = async (userId) => {
        try {
            await deleteDoc(doc(db, "users", userId));
            fetchUsers(); // Refresh list
            Alert.alert("Success", "User deleted successfully");
        } catch (error) {
            console.log("Error deleting user:", error);
            Alert.alert("Error", "Could not delete user");
        }
    };

    // Component hiển thị 1 user
    const UserCard = ({ item }) => (
        <View className="bg-[#3b3b3b] p-4 rounded-lg mb-3">
            <View className="flex-row justify-between items-start mb-3">
                <View className="flex-1">
                    <Text className="text-white font-bold text-lg mb-1">{item.email}</Text>

                    <View className="flex-row items-center mb-2">
                        <View
                            className={`px-2 py-1 rounded mr-2 ${item.isAdmin ? 'bg-[#f49b33]' : 'bg-gray-600'
                                }`}
                        >
                            <Text className={`text-xs font-semibold ${item.isAdmin ? 'text-[#2b2b2b]' : 'text-white'
                                }`}>
                                {item.isAdmin ? 'ADMIN' : 'USER'}
                            </Text>
                        </View>

                        {item.displayName && (
                            <Text className="text-gray-400 text-sm">{item.displayName}</Text>
                        )}
                    </View>
                </View>

                <View className="flex-row">
                    <TouchableOpacity
                        onPress={() => toggleAdminStatus(item)}
                        className="mr-3 p-2"
                    >
                        <Ionicons
                            name={item.isAdmin ? "shield-checkmark" : "shield-outline"}
                            size={20}
                            color="#f49b33"
                        />
                    </TouchableOpacity>

                    {!item.isAdmin && (
                        <TouchableOpacity
                            onPress={() => deleteUser(item)}
                            className="p-2"
                        >
                            <Ionicons name="trash" size={20} color="#ff6b6b" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <View className="space-y-2">
                <View className="flex-row items-center">
                    <Ionicons name="calendar" size={16} color="#f49b33" />
                    <Text className="text-gray-300 ml-2">
                        Joined: {item.createdAt ? new Date(item.createdAt.seconds * 1000).toLocaleDateString('vi-VN') : 'Unknown'}
                    </Text>
                </View>

                <View className="flex-row items-center">
                    <Ionicons name="key" size={16} color="#f49b33" />
                    <Text className="text-gray-300 ml-2">ID: {item.id}</Text>
                </View>

                {item.note && (
                    <View className="flex-row items-center">
                        <Ionicons name="information-circle" size={16} color="#f49b33" />
                        <Text className="text-gray-300 ml-2">{item.note}</Text>
                    </View>
                )}
            </View>
        </View>
    );

    // Tính toán số user admin và user thường
    const getUserStats = () => {
        const adminCount = users.filter(user => user.isAdmin).length;
        const regularCount = users.filter(user => !user.isAdmin).length;
        return { adminCount, regularCount };
    };

    // Hiển thị màn hình loading khi đang lấy dữ liệu
    if (loading) {
        return (
            <SafeAreaView className="flex-1 justify-center items-center bg-[#2b2b2b]">
                <Text className="text-white text-lg">Loading Users...</Text>
            </SafeAreaView>
        );
    }

    const stats = getUserStats();

    return (
        <SafeAreaView className="flex-1 bg-[#2b2b2b]">
            <View className="flex-1 p-4">
                <Text className="text-2xl font-bold text-[#f49b33] mb-4">
                    Users Management
                </Text>

                {/* Stats */}
                <View className="flex-row mb-6">
                    <View className="bg-[#3b3b3b] p-4 rounded-lg flex-1 mr-1">
                        <Text className="text-gray-400 text-sm">Total Users</Text>
                        <Text className="text-white text-2xl font-bold">{users.length}</Text>
                    </View>
                    <View className="bg-[#3b3b3b] p-4 rounded-lg flex-1 mx-1">
                        <Text className="text-gray-400 text-sm">Admins</Text>
                        <Text className="text-[#f49b33] text-2xl font-bold">{stats.adminCount}</Text>
                    </View>
                    <View className="bg-[#3b3b3b] p-4 rounded-lg flex-1 ml-1">
                        <Text className="text-gray-400 text-sm">Regular</Text>
                        <Text className="text-white text-2xl font-bold">{stats.regularCount}</Text>
                    </View>
                </View>

                {/* Instructions */}
                <View className="bg-blue-900/30 p-3 rounded-lg mb-4">
                    <View className="flex-row items-center mb-2">
                        <Ionicons name="information-circle" size={20} color="#60a5fa" />
                        <Text className="text-blue-400 font-semibold ml-2">Quick Actions</Text>
                    </View>
                    <Text className="text-blue-300 text-sm">
                        • Tap shield icon to toggle admin privileges{'\n'}
                        • Tap trash icon to delete regular users{'\n'}
                        • Admin users cannot be deleted
                    </Text>
                </View>

                {users.length === 0 ? (
                    <View className="flex-1 justify-center items-center">
                        <Ionicons name="people-outline" size={64} color="#888" />
                        <Text className="text-gray-400 text-lg mt-4">No users found</Text>
                        <Text className="text-gray-500 text-center mt-2">
                            Users will appear here when they register
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={users}
                        renderItem={({ item }) => <UserCard item={item} />}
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
