/**
 * admin.jsx - File redirect cho admin panel
 * Chuyển hướng từ /admin sang /admin/ (admin dashboard)
 * Đây là entry point cho admin section
 */

// Import Redirect component từ Expo Router
import { Redirect } from 'expo-router';

/**
 * AdminRedirect - Component redirect đơn giản
 * Tự động chuyển hướng người dùng từ /admin sang /admin/
 * @returns {JSX.Element} Redirect component
 */
export default function AdminRedirect() {
    // Redirect tới admin dashboard
    return <Redirect href="/(admin)/" />;
}
