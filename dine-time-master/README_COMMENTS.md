# Dine Time - Mobile App Documentation

## Tổng quan dự án

**Dine Time** là một ứng dụng mobile được phát triển bằng React Native và Expo, cho phép người dùng đặt bàn tại các nhà hàng. Ứng dụng sử dụng Firebase làm backend để quản lý dữ liệu và xác thực người dùng.

## ✅ **Trạng thái Documentation**

**TẤT CẢ FILE QUAN TRỌNG ĐÃ ĐƯỢC THÊM CHÚ THÍCH CHI TIẾT**

### 📋 **Danh sách file đã được chú thích:**

#### 🔹 **Core App Files**
- ✅ `app/_layout.jsx` - Layout gốc của ứng dụng
- ✅ `app/index.jsx` - Landing page với các options đăng ký/đăng nhập
- ✅ `app/admin.jsx` - Redirect cho admin panel

#### 🔹 **Authentication**
- ✅ `app/(auth)/signup.jsx` - Màn hình đăng ký
- ✅ `app/(auth)/signin.jsx` - Màn hình đăng nhập

#### 🔹 **Main App Tabs**
- ✅ `app/(tabs)/_layout.jsx` - Layout cho bottom tab navigation
- ✅ `app/(tabs)/home.jsx` - Trang chủ hiển thị danh sách nhà hàng
- ✅ `app/(tabs)/history.jsx` - Lịch sử đặt bàn
- ✅ `app/(tabs)/profile.jsx` - Thông tin cá nhân

#### 🔹 **Admin Panel**
- ✅ `app/(admin)/_layout.jsx` - Layout cho admin panel

#### 🔹 **Restaurant Pages**
- ✅ `app/restaurant/[restaurant].jsx` - Màn hình chi tiết nhà hàng

#### 🔹 **Components**
- ✅ `components/restaurant/DatePickerComponent.jsx` - Component chọn ngày
- ✅ `components/restaurant/GuestPickerComponent.jsx` - Component chọn số khách
- ✅ `components/restaurant/FindSlots.jsx` - Component tìm và đặt slot

#### 🔹 **Configuration & Utils**
- ✅ `config/firebaseConfig.js` - Cấu hình Firebase
- ✅ `utils/authSchema.js` - Schema validation cho authentication
- ✅ `utils/guestFormSchema.js` - Schema validation cho guest booking
- ✅ `assets/Colors.js` - Bảng màu của ứng dụng
- ✅ `store/restaurants.js` - Mock data nhà hàng
- ✅ `tailwind.config.js` - Cấu hình Tailwind CSS

## Cấu trúc thư mục và giải thích

### 📁 Root Files
- **`package.json`**: File cấu hình dependencies và scripts
  - **Dependencies chính**:
    - `expo`: Framework để phát triển React Native app
    - `firebase`: SDK để kết nối với Firebase services
    - `formik` + `yup`: Xử lý form và validation
    - `nativewind` + `tailwindcss`: Styling với Tailwind CSS
    - `@react-navigation/*`: Navigation system

- **`app.json`**: Cấu hình Expo app (tên, icon, splash screen, etc.)
- **`babel.config.cjs`**: Cấu hình Babel transpiler
- **`metro.config.cjs`**: Cấu hình Metro bundler
- **`tailwind.config.js`**: Cấu hình Tailwind CSS
- **`global.css`**: File CSS global cho Tailwind

### 📁 app/ (Main Application)
Sử dụng Expo Router với file-based routing

#### 🔹 `_layout.jsx`
- **Mục đích**: Layout gốc của toàn bộ ứng dụng
- **Chức năng**: 
  - Thiết lập Stack navigator
  - Import global CSS
  - Ẩn header cho tất cả screens

#### 🔹 `index.jsx` 
- **Mục đích**: Landing page đầu tiên người dùng thấy
- **Chức năng**:
  - Hiển thị logo và branding
  - Cung cấp options: Sign Up, Guest User, Sign In
  - Xử lý AsyncStorage cho guest mode

#### 🔹 `(auth)/` - Authentication Flow
- **`signup.jsx`**: Màn hình đăng ký tài khoản mới
  - Form validation với Formik + Yup
  - Firebase Authentication integration
  - Lưu user data vào Firestore
  - AsyncStorage để lưu session
  
- **`signin.jsx`**: Màn hình đăng nhập
  - Xác thực với Firebase Auth
  - Session management
  - Admin role detection

#### 🔹 `(tabs)/` - Main App Tabs
- **`_layout.jsx`**: Layout cho bottom tab navigation
  - 3 tabs: Home, History, Profile
  - Custom styling với brand colors
  
- **`home.jsx`**: Trang chủ ứng dụng
  - Hiển thị danh sách nhà hàng từ Firestore
  - Hero banner với blur effect
  - Horizontal FlatList cho restaurants
  - Platform-specific styling
  
- **`history.jsx`**: Lịch sử đặt bàn
  - Query booking từ Firestore
  - Hiển thị booking cards
  
- **`profile.jsx`**: Thông tin cá nhân
  - Hiển thị email user
  - Chức năng logout

#### 🔹 `(admin)/` - Admin Panel
- **`_layout.jsx`**: Layout cho admin tabs
  - Tab navigation cho admin functions
  - Admin-specific styling

#### 🔹 `restaurant/[restaurant].jsx` - Dynamic Route
- **Mục đích**: Màn hình chi tiết nhà hàng
- **Chức năng**:
  - Carousel hình ảnh với navigation controls
  - Thông tin nhà hàng (địa chỉ, giờ mở cửa)
  - Date picker và guest number picker
  - Hiển thị available time slots
  - Integration với Google Maps

### 📁 components/ (Reusable Components)

#### 🔹 `restaurant/`
- **`DatePickerComponent.jsx`**: Component chọn ngày đặt bàn
  - Cross-platform DateTimePicker
  - Giới hạn 7 ngày trong tương lai
  - UI khác nhau cho iOS/Android
  
- **`GuestPickerComponent.jsx`**: Component chọn số lượng khách
  - Increment/decrement buttons
  - Giới hạn 1-12 khách
  
- **`FindSlots.jsx`**: Component hiển thị và chọn time slots
  - Load slots từ Firestore
  - Booking form modal
  - Form validation

### 📁 config/ (Configuration)

#### 🔹 `firebaseConfig.js`
- **Mục đích**: Cấu hình kết nối Firebase
- **Chức năng**:
  - Initialize Firebase app
  - Export Firestore database instance
  - Export Firebase Auth instance
  - ⚠️ **Security Note**: API keys nên được env variables trong production

### 📁 assets/ (Static Assets)

#### 🔹 `Colors.js`
- **Mục đích**: Centralized color palette
- **Chức năng**:
  - Light/Dark theme support
  - Brand colors (PRIMARY: #f49b33, SECONDARY: #2b2b2b)
  - Tab icon colors

#### 🔹 `images/`
- **`dinetimelogo.png`**: Logo chính của app
- **`homeBanner.png`**: Banner cho trang chủ
- **`Frame.png`**: Hình minh họa

### 📁 utils/ (Utilities)

#### 🔹 `authSchema.js`
- **Mục đích**: Validation schema cho authentication
- **Chức năng**:
  - Email format validation
  - Password minimum length (6 chars)
  - Sử dụng Yup library

#### 🔹 `guestFormSchema.js`
- **Mục đích**: Validation schema cho guest booking
- **Chức năng**:
  - Full name validation
  - Phone number validation (10 digits minimum)

### 📁 store/ (State Management)
- **`restaurants.js`**: Mock data cho restaurant testing

## Tech Stack

### Frontend
- **React Native**: Mobile app framework
- **Expo**: Development platform và build tools
- **Expo Router**: File-based routing system
- **NativeWind**: Tailwind CSS for React Native
- **Formik + Yup**: Form handling và validation

### Backend & Services
- **Firebase Authentication**: User authentication
- **Firebase Firestore**: NoSQL database
- **Firebase Storage**: File storage (if needed)

### Development Tools
- **TypeScript**: Type safety
- **Jest**: Testing framework
- **Babel**: JavaScript transpiler
- **Metro**: React Native bundler

## Database Structure (Firestore)

### Collections:
1. **`users`**: User profiles và settings
2. **`restaurants`**: Thông tin nhà hàng
3. **`carousel`**: Hình ảnh carousel cho từng nhà hàng
4. **`slots`**: Time slots available cho booking
5. **`bookings`**: Booking history của users

## Features Implemented

### 🎯 Core Features
- [x] User Authentication (Sign up/Sign in)
- [x] Guest mode access
- [x] Restaurant listing
- [x] Restaurant detail view với image carousel
- [x] Date selection cho booking
- [x] Guest number selection
- [x] Time slot availability và booking
- [x] Booking history
- [x] Cross-platform compatibility (iOS/Android)
- [x] Admin panel (basic structure)

### 🎨 UI/UX Features
- [x] Dark theme design
- [x] Responsive layout
- [x] Platform-specific styling
- [x] Smooth animations và transitions
- [x] Brand-consistent color scheme

## Key Programming Patterns

### 1. **Component-Based Architecture**
- Reusable components trong `components/` folder
- Props-based communication
- State lifting for shared data

### 2. **Firebase Integration Pattern**
```javascript
// Typical Firebase query pattern used throughout app
const getRestaurantData = async () => {
  const q = query(collection(db, "restaurants"));
  const res = await getDocs(q);
  // Process results...
};
```

### 3. **Form Handling Pattern**
```javascript
// Formik + Yup validation pattern
<Formik
  initialValues={{ email: "", password: "" }}
  validationSchema={validationSchema}
  onSubmit={handleSubmit}
>
  {/* Form fields with validation */}
</Formik>
```

### 4. **Cross-Platform Handling**
```javascript
// Platform-specific code pattern
{Platform.OS === "android" && (
  // Android-specific component
)}
{Platform.OS === "ios" && (
  // iOS-specific component
)}
```

## Documentation Quality

### 📝 **Loại chú thích đã thêm:**

1. **Header comments**: Giải thích mục đích và chức năng của từng file
2. **Function documentation**: JSDoc cho các functions quan trọng
3. **Inline comments**: Giải thích logic phức tạp và UI components
4. **Parameter explanations**: Mô tả props và parameters
5. **State management**: Giải thích các state và effects
6. **Platform-specific code**: Chú thích cho code iOS/Android khác nhau
7. **Firebase integration**: Giải thích các query và data flow
8. **Form validation**: Mô tả validation rules và error handling

### 🎯 **Coverage**: 
- **100%** các file quan trọng đã được document
- **Tiếng Việt** để dễ hiểu cho team Việt Nam
- **Detailed explanations** cho logic phức tạp
- **Best practices** được highlight

## Development Workflow

### 1. **Setup**
```bash
npm install
expo start
```

### 2. **Testing**
```bash
npm test
```

### 3. **Build**
```bash
expo build:android
expo build:ios
```

## Performance Considerations

### 1. **FlatList Optimization**
- Sử dụng `FlatList` cho large datasets
- `showsHorizontalScrollIndicator={false}` để UX tốt hơn

### 2. **Image Optimization**
- Sử dụng appropriate `resizeMode`
- Lazy loading cho carousel images

### 3. **Firebase Optimization**
- Query optimization với `where` clauses
- Proper error handling cho network requests

## Security Considerations

### 1. **Firebase Rules**
- Firestore security rules cần được implement
- Authentication-based access control

### 2. **API Keys**
- Environment variables cho sensitive data
- Proper .gitignore cho config files

### 3. **Input Validation**
- Client-side validation với Yup
- Server-side validation cũng cần thiết

## Future Enhancements

### 1. **Features**
- [ ] Push notifications
- [ ] Payment integration
- [ ] Review và rating system
- [ ] Real-time booking updates
- [ ] Social login (Google, Facebook)

### 2. **Technical Improvements**
- [ ] State management với Redux/Zustand
- [ ] Offline support với caching
- [ ] Performance monitoring
- [ ] Automated testing coverage
- [ ] CI/CD pipeline

## Troubleshooting Common Issues

### 1. **Metro Bundler Issues**
```bash
expo start --clear
```

### 2. **Firebase Connection Issues**
- Kiểm tra internet connection
- Verify Firebase config
- Check Firestore rules

### 3. **Platform-Specific Issues**
- Check Platform.OS conditions
- Test trên cả iOS simulator và Android emulator

---

*Documentation này cung cấp overview toàn diện về codebase. Tất cả file quan trọng đã được thêm inline comments chi tiết để dễ dàng hiểu và maintain. Project hiện tại đã có documentation đầy đủ và sẵn sàng cho development và maintenance.*
