/**
 * _layout.jsx - Layout cho admin panel
 * Định nghĩa tab navigation cho các chức năng admin
 * Bao gồm: Dashboard, Bookings, Restaurants, Users, Profile
 */

// Import components cần thiết
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

/**
 * AdminLayout - Component layout cho admin panel
 * Tạo bottom tab navigation với styling phù hợp cho admin interface
 * @returns {JSX.Element} Tab navigator cho admin functions
 */
export default function AdminLayout() {
    return (
        <Tabs
            screenOptions={{
                // Styling cho tab bar
                tabBarStyle: {
                    backgroundColor: '#2b2b2b',    // Nền tối
                    borderTopColor: '#f49b33',     // Border top màu cam
                },
                tabBarActiveTintColor: '#f49b33',   // Màu tab active
                tabBarInactiveTintColor: '#888',    // Màu tab inactive

                // Styling cho header
                headerStyle: {
                    backgroundColor: '#2b2b2b',     // Nền header tối
                },
                headerTintColor: '#f49b33',         // Màu text header
                headerTitleStyle: {
                    fontWeight: 'bold',             // Font weight header
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Dashboard',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="home" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="restaurants"
                options={{
                    title: 'Restaurants',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="restaurant" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="bookings"
                options={{
                    title: 'Bookings',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="calendar" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="users"
                options={{
                    title: 'Users',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="people" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="person" size={size} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}
