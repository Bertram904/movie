# Ung Dung Android Cham Cong Nhan Vien

Ung dung duoc xay dung bang React Native (Expo) + SQLite, tap trung vao bai toan quan ly nhan su, cham cong theo ma moi ngay, tinh luong theo cong, va thong ke tong hop.

## Chuc nang nghiep vu

- Quan ly nhan vien: them moi, xem danh sach, xoa nhan vien.
- Cham cong hang ngay: nhan vien chon ten va nhap ma check-in trong ngay.
- Ma check-in theo ngay: he thong tu dong quay ma moi khi sang ngay moi.
- Tinh luong theo cong: tong luong = so ngay cong * luong/ngay.
- Thong ke tong hop: tong nhan su, tong ngay cong, tong quy luong.
- Quan tri he thong: cap nhat nhanh ma check-in va xem ngay hieu luc.

## Cong nghe su dung

- React Native + Expo SDK 54
- React Navigation (Bottom Tabs + Stack)
- Expo SQLite (`expo-sqlite`)
- Expo Vector Icons

## Cau truc du lieu SQLite

### Bang `employees`

- `id`: khoa chinh
- `name`: ho ten nhan vien
- `phone`: so dien thoai
- `position`: chuc vu
- `salary_per_day`: luong moi ngay cong
- `join_date`: ngay tham gia

### Bang `attendance`

- `id`: khoa chinh
- `employee_id`: lien ket toi nhan vien
- `date`: ngay cham cong (YYYY-MM-DD)
- `check_in_time`: gio check-in
- `status`: trang thai (mac dinh `present`)

### Bang `configs`

- `daily_code`: ma check-in hien tai
- `daily_code_date`: ngay hieu luc cua ma

## Giao dien chinh

- `Attendance`: diem danh nhan vien theo ma trong ngay.
- `Employees`: quan ly danh sach nhan vien.
- `Stats`: thong ke cong va luong theo tung nhan vien + tong hop.
- `Admin`: cau hinh ma check-in va thong tin he thong.

## Cai dat va chay

```bash
npm install
npm start
```

Chay tren Android:

```bash
npm run android
```

## Luong nghiep vu de xuat

1. Quan tri vien tao/doi ma check-in.
2. Nhan vien mo man hinh diem danh, chon ten, nhap dung ma.
3. He thong kiem tra:
   - Ma check-in hop le trong ngay.
   - Nhan vien chua cham cong trong ngay.
4. Luu du lieu cham cong vao SQLite.
5. Man hinh thong ke tu dong cap nhat ngay cong va tong luong.

## Ghi chu

- Du lieu luu local tren thiet bi bang SQLite.
- Project phu hop mo rong them: phan quyen admin/nhan vien, xuat bao cao, dong bo server.
# 🎬 CinemaApp — Movie Ticket Booking App

> Ứng dụng đặt vé xem phim trực tuyến xây dựng bằng **React Native (Expo)** + **Firebase**

---

## 📱 Giao diện ứng dụng

### Trang chủ & Danh sách phim

| Home Screen | Danh sách phim | Chi tiết phim |
|:-----------:|:--------------:|:-------------:|
| ![Home](docs/images/home.jpg) | ![Movies](docs/images/movies.jpg) | ![Detail](docs/images/movie-detail.jpg) |

### Rạp chiếu & Lịch chiếu

| Hệ thống rạp | Lịch chiếu | Chọn ghế |
|:------------:|:----------:|:--------:|
| ![Theaters](docs/images/theaters.jpg) | ![Showtimes](docs/images/showtimes.jpg) | ![Seat](docs/images/seat-booking.jpg) |

### Vé & Tài khoản

| Vé của tôi | Chi tiết vé | Đăng nhập |
|:----------:|:-----------:|:---------:|
| ![Tickets](docs/images/tickets.jpg) | ![Ticket Detail](docs/images/ticket-detail.jpg) | ![Login](docs/images/login.jpg) |

### Push Notification — Nhắc giờ chiếu

![Notification](docs/images/notification.png)

> Sau khi đặt vé thành công, app tự động gửi push notification nhắc trước **1 tiếng** khi phim sắp chiếu.

---

## 🔥 Firebase Services đã tích hợp

| Service | Chức năng |
|---------|-----------|
| **Firebase Authentication** | Đăng nhập / Đăng ký Email & Password |
| **Cloud Firestore** | Lưu trữ phim, rạp, lịch chiếu, vé realtime |
| **Firestore Transaction** | Đặt vé atomic — tránh double-booking |
| **Push Notification (FCM)** | Nhắc giờ chiếu 1 tiếng trước khi phim bắt đầu |

---

## 🗄️ Cấu trúc Firestore Database

```
📁 movies/        { title, genre, duration, rating, posterUrl, basePrice }
📁 theaters/      { name, address, city, imageUrl }
📁 showtimes/     { movieId, theaterId, startTime, room, format, availableSeats, ... }
📁 tickets/       { userId, showtimeId, seatCodes, totalPrice, promoCode, status, ... }
📁 users/         { email, fullName, fcmToken, createdAt }
```

---

## 🚀 Chức năng chính

- ✅ **Đăng nhập / Đăng ký** — Firebase Authentication (Email/Password)
- ✅ **Xem danh sách phim** — Load từ Cloud Firestore
- ✅ **Xem chi tiết phim** — Rating, thể loại, giá vé, suất chiếu
- ✅ **Hệ thống rạp chiếu** — 4 rạp tại TP.HCM, Hà Nội, Đà Nẵng
- ✅ **Lịch chiếu** — 2D / IMAX / 4DX với số ghế realtime
- ✅ **Chọn ghế & đặt vé** — Sơ đồ ghế trực quan, chọn nhiều ghế
- ✅ **Mã khuyến mãi** — CINE10 (giảm 10%), STUDENT20 (giảm 20%), NIGHT30K (giảm 30k)
- ✅ **Thanh toán** — Ví điện tử / Momo / ZaloPay / Thẻ ngân hàng (demo)
- ✅ **Lưu vé Firebase** — Vé lưu Firestore, xem lại bất kỳ lúc nào
- ✅ **Push Notification (FCM)** — Tự động nhắc giờ chiếu 1 tiếng trước khi phim bắt đầu

---

## 🛠️ Cài đặt & Chạy

```bash
# Clone project
git clone https://github.com/KienPT0610/mini-app02.git
cd mini-app02

# Cài dependencies
npm install

# Cấu hình Firebase (xem bên dưới)
# Chỉnh sửa src/core/firebase.js

# Chạy app
npm start
```

### Cấu hình Firebase

1. Truy cập [https://console.firebase.google.com](https://console.firebase.google.com)
2. Tạo project → Đăng ký Web App → Copy `firebaseConfig`
3. Dán vào `src/core/firebase.js`
4. Bật **Authentication > Email/Password**
5. Tạo **Firestore Database** (test mode)

---

## 📁 Cấu trúc thư mục

```
src/
├── context/          # AppContext (Firebase Auth state)
├── core/             # firebase.js, firebaseSeeder.js, mockData.js
├── features/
│   ├── auth/         # LoginScreen, AuthController
│   ├── movie/        # HomeScreen, MovieListScreen, MovieDetailScreen,
│   │                 # ShowtimeListScreen, TheaterListScreen, MovieController
│   └── ticket/       # SeatBookingScreen, TicketListScreen, TicketDetailScreen,
│                     # TicketController, TicketModel
├── navigation/       # AppNavigator (Stack + Bottom Tabs)
└── components/       # Header
```

---

## 🎟️ Mã khuyến mãi demo

| Mã | Giảm giá |
|----|----------|
| `CINE10` | Giảm 10% (tối đa 50,000đ) |
| `STUDENT20` | Giảm 20% (tối đa 70,000đ) |
| `NIGHT30K` | Giảm thẳng 30,000đ |

---

## 👨‍💻 Công nghệ sử dụng

- **React Native** + **Expo SDK 54**
- **Firebase JS SDK v12** (Auth + Firestore)
- **React Navigation** (Stack + Bottom Tabs)
- **AsyncStorage** — Persist session
- **Expo Go** — Test trên thiết bị thật

---

*Bài tập môn Mobile App Development — Firebase Movie Ticket App*
