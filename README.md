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

---

## 🔥 Firebase Services đã tích hợp

| Service | Chức năng |
|---------|-----------|
| **Firebase Authentication** | Đăng nhập / Đăng ký Email & Password |
| **Cloud Firestore** | Lưu trữ phim, rạp, lịch chiếu, vé realtime |
| **Firestore Transaction** | Đặt vé atomic — tránh double-booking |
| **Push Notification (mock)** | Nhắc giờ chiếu sau khi đặt vé |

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
- ✅ **Push Notification** — Nhắc giờ chiếu sau khi đặt vé thành công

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
