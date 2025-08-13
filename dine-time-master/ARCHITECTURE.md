# Dine Time - Kiến Trúc & Luồng Hoạt Động

Tài liệu này mô tả cách các phần trong dự án hoạt động, vai trò từng file chính và cách chúng liên kết với nhau. (Ngôn ngữ: Việt)

---
## 1. Tổng quan kiến trúc
Ứng dụng sử dụng: Expo + React Native + expo-router (file-based routing) + Firebase (Auth + Firestore) + AsyncStorage + NativeWind (Tailwind).

Cấu trúc điều hướng phân tách thành 3 nhóm chính:
- `(auth)`: Các màn hình Authentication (signin, signup)
- `(tabs)`: Giao diện người dùng cuối (Home / History / Profile)
- `(admin)`: Giao diện quản trị (Dashboard / Restaurants / Bookings / Users / Profile)

Các nhóm được quản lý qua file `_layout.jsx` tương ứng. Group đặt trong ngoặc tròn `()` sẽ không xuất hiện trong URL thực tế nhưng dùng để gom logic.

```
app/
  _layout.jsx          (Root stack)
  index.jsx            (Landing / Intro nếu có)
  (auth)/...           (Đăng nhập / đăng ký)
  (tabs)/_layout.jsx   (Bottom tabs user)
  (admin)/_layout.jsx  (Tabs admin)
```

---
## 2. Hệ thống điều hướng (Navigation Flow)
### 2.1 Root Level: `app/_layout.jsx`
- Dùng `<Stack>` để khai báo navigation cấp cao nhất.
- Khai báo: `index`, `(tabs)` (và mặc định có thể truy cập `(admin)` nếu gọi bằng router).
- Quyết định ẩn header toàn cục.

### 2.2 Nhóm người dùng: `app/(tabs)/_layout.jsx`
- Sử dụng `<Tabs>` để tạo bottom tab.
- Các màn hình chính: `home.jsx`, `history.jsx`, `profile.jsx`.
- Chuyển tab bằng `router.push('/(tabs)/home')` hoặc khi đang trong group dùng `router.push('home')`.

### 2.3 Nhóm quản trị: `app/(admin)/_layout.jsx`
- Cũng dùng `<Tabs>` cho Dashboard + Restaurants + Bookings + Users + Profile.
- Truy cập nhóm này sau khi đăng nhập và xác thực quyền admin (`signin.jsx`).

### 2.4 Nhóm auth: `app/(auth)/signin.jsx`, `signup.jsx`
- Xử lý form, xác thực Firebase Auth.
- Nếu user là admin -> `router.replace('/(admin)')`; ngược lại -> `router.replace('/(tabs)/home')`.

---
## 3. Xác thực & Phân quyền
| Thành phần | Vai trò |
|------------|--------|
| Firebase Auth | Xác thực email/password |
| Firestore `users` | Lưu thêm metadata: `isAdmin`, `createdAt`, `displayName` |
| AsyncStorage | Lưu cục bộ: `userEmail`, `isGuest`, `isAdmin` |

Luồng đăng nhập:
1. Người dùng submit form ở `signin.jsx`.
2. Gọi `signInWithEmailAndPassword` (Firebase Auth).
3. Lấy document user từ `users` (Firestore).
4. Lưu `isAdmin` vào AsyncStorage.
5. Điều hướng theo role:
   - Admin: `/(admin)`
   - User thường: `/(tabs)/home`

Kiểm tra quyền admin trong các màn hình admin: ví dụ `app/(admin)/index.jsx` đọc `isAdmin` từ AsyncStorage; nếu != 'true' thì chuyển về `/home` (trong tabs).

---
## 4. Các màn hình chính & Chức năng
### 4.1 `(admin)` nhóm
| File | Mô tả |
|------|------|
| `_layout.jsx` | Tabs cho admin |
| `index.jsx` | Dashboard: thống kê (restaurants, bookings, users, today bookings) |
| `restaurants.jsx` | CRUD nhà hàng (Firestore collection `restaurants`) |
| `bookings.jsx` | Danh sách + hủy đặt chỗ (`bookings`) |
| `users.jsx` | Danh sách user, toggle admin, xóa user thường (`users`) |
| `profile.jsx` | Thông tin admin, logout, shortcut điều hướng |

### 4.2 `(tabs)` nhóm
| File | Mô tả |
|------|------|
| `_layout.jsx` | Tabs người dùng cuối |
| `home.jsx` | Danh sách nhà hàng / gọi chọn slot (giả định) |
| `history.jsx` | Lịch sử đặt bàn của user (giả định) |
| `profile.jsx` | Hồ sơ cá nhân user (logout, v.v.) |

### 4.3 `(auth)` nhóm
| File | Mô tả |
|------|------|
| `signin.jsx` | Đăng nhập, phân quyền, chuyển route |
| `signup.jsx` | Đăng ký (giả định tương tự) |

---
## 5. Kết nối Firebase
| File | Vai trò |
|------|--------|
| `config/firebaseConfig.js` | Khởi tạo Firebase app (API keys) |
| `app/(auth)/signin.jsx` | Gọi Auth + đọc Firestore user |
| `app/(admin)/*.jsx` | Thao tác collections: bookings, restaurants, users |

Collections chính:
- `users`: { isAdmin, createdAt, displayName, ... }
- `restaurants`: { name, address, seats, opening, closing, image }
- `bookings`: { restaurant(ref hoặc embed), date, slot, guests, email, name, phone }

---
## 6. State & Data Flow (Ví dụ)
Đặt chỗ (Booking) (giả định logic tổng quát):
1. User chọn nhà hàng ở `home.jsx` -> điều hướng `restaurant/[restaurant].jsx`.
2. Chọn ngày (component `DatePickerComponent.jsx`), chọn slot (`FindSlots.jsx`), số khách (`GuestPickerComponent.jsx`).
3. Submit tạo document trong `bookings`.
4. Admin xem trong `bookings.jsx` (re-fetch Firestore).
5. Dashboard (`index.jsx`) tổng hợp số lượng.

---
## 7. Các Component phụ (components/restaurant)
| Component | Vai trò |
|----------|--------|
| `DatePickerComponent.jsx` | Chọn ngày đặt (có thể wrap DateTimePicker) |
| `FindSlots.jsx` | Hiển thị slot khả dụng dựa vào nhà hàng & ngày |
| `GuestPickerComponent.jsx` | Chọn số lượng khách |

Chúng được import trong trang chi tiết nhà hàng: `app/restaurant/[restaurant].jsx` (chưa đọc nhưng theo convention).

Luồng liên kết:
`home.jsx` -> chọn 1 nhà hàng -> `/restaurant/[id]` -> dùng các component ở trên để tạo booking.

---
## 8. AsyncStorage Keys
| Key | Ý nghĩa | Được set ở |
|-----|---------|-----------|
| `userEmail` | Email user đăng nhập | `signin.jsx` |
| `isGuest` | Chế độ khách | `signin.jsx` (guest) |
| `isAdmin` | Quyền admin | `signin.jsx` / dùng ở admin screens |

Xóa khi logout (admin profile / user profile).

---
## 9. Styling
- Dùng NativeWind (Tailwind classes trong `className`).
- Màu sắc custom trong `assets/Colors.js`.
- CSS global: `global.css` áp dụng fonts, base.

---
## 10. Điều hướng phổ biến
| Hành động | Lệnh |
|----------|------|
| Chuyển tới màn hình admin restaurants | `router.push('/(admin)/restaurants')` |
| Quay về dashboard admin | `router.push('/(admin)')` hoặc `router.replace('/(admin)')` |
| Chuyển user tabs home | `router.replace('/(tabs)/home')` |
| Đăng xuất -> signin | `router.push('/signin')` |

Lưu ý: Group `()` không hiện trong URL cuối cùng khi deep link, nhưng cần khi điều hướng tuyệt đối trong app code.

---
## 11. Bảo mật tối thiểu (Hiện trạng)
- Kiểm tra quyền dựa vào AsyncStorage (client-side) -> Có thể bị giả mạo.
- Nên bổ sung Cloud Rules hoặc custom claims Auth để bảo vệ Firestore.

Đề xuất cải tiến:
1. Dùng Firebase Security Rules kiểm tra `request.auth.token.isAdmin == true`.
2. Dùng `onAuthStateChanged` central để redirect nếu không hợp lệ.
3. Thêm loading/guard ở root layout.

---
## 12. Sơ đồ Text Luồng Đăng nhập
```
[signin.jsx]
  -> signInWithEmailAndPassword
    -> getDoc(users/{uid})
      -> nếu isAdmin = true
            set AsyncStorage isAdmin=true
            router.replace('/(admin)')
         else
            set AsyncStorage isAdmin=false
            router.replace('/(tabs)/home')
```

---
## 13. Sơ đồ Text Luồng Admin CRUD Nhà Hàng
```
[restaurants.jsx]
  useEffect -> fetchRestaurants() -> getDocs(restaurants)
  Thêm: open modal -> handleSave() -> addDoc(collection('restaurants')) -> refetch
  Sửa: set editingRestaurant -> updateDoc(doc('restaurants', id)) -> refetch
  Xóa: alert confirm -> deleteDoc(doc('restaurants', id)) -> refetch
  Dashboard: index.jsx -> getDocs('restaurants').size để thống kê
```

---
## 14. Điểm cần chú ý khi mở rộng
| Mục tiêu | Gợi ý |
|---------|-------|
| Pagination bookings | Dùng `limit` + `startAfter` Firestore |
| Realtime update | Thay `getDocs` -> `onSnapshot` |
| Tối ưu permissions | Dùng custom claims + security rules |
| Tối ưu code lặp | Tạo hooks: `useCollectionCount(collectionName)` |
| Loading skeleton | Thêm component skeleton thay vì Text loading |

---
## 15. Danh sách File Chính & Vai Trò Ngắn Gọn
| File | Vai trò |
|------|--------|
| `app/_layout.jsx` | Root stack navigation |
| `app/(tabs)/_layout.jsx` | Tabs người dùng |
| `app/(admin)/_layout.jsx` | Tabs admin |
| `app/(auth)/signin.jsx` | Đăng nhập & phân quyền |
| `app/(admin)/index.jsx` | Dashboard admin |
| `app/(admin)/restaurants.jsx` | CRUD nhà hàng |
| `app/(admin)/bookings.jsx` | Quản lý đặt chỗ |
| `app/(admin)/users.jsx` | Quản lý user & role |
| `app/(admin)/profile.jsx` | Hồ sơ admin & logout |
| `components/restaurant/*.jsx` | Component hỗ trợ đặt chỗ |
| `config/firebaseConfig.js` | Khởi tạo Firebase |
| `utils/authSchema.js` | Yup schema validate form auth |
| `utils/guestFormSchema.js` | Validate form khách (nếu dùng) |
| `store/restaurants.js` | (Nếu có logic global - chưa đọc chi tiết) |

---
## 16. Liên kết giữa các nhóm
- Auth -> thiết lập role -> điều hướng vào group phù hợp (tabs hoặc admin)
- Admin group đọc Firestore tổng hợp -> hiển thị dashboard
- Tabs group cho user thao tác đặt -> dữ liệu phản ánh bên admin

---
## 17. Checklist Những Gì Có Thể Thêm (Tùy Chọn)
- [ ] Thêm hook `useAuthGuard`
- [ ] Thêm loading global trong RootLayout
- [ ] Thêm audit log collection
- [ ] Thêm filter / search trong bookings
- [ ] Tối ưu query bằng index Firestore

---
Nếu cần bản tiếng Anh hoặc sơ đồ hình ảnh (Mermaid), cứ yêu cầu.
