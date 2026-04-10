// src/features/movie/screens/HomeScreen.js
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Image, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header';
import { COLORS } from '../../../constants/colors';
import { FONTS } from '../../../constants/fonts';
import MovieController from '../controllers/MovieController';
import { useApp } from '../../../context/AppContext';
import { MOCK_MOVIES, MOCK_SHOWTIMES } from '../../../core/mockData';

export default function HomeScreen() {
  const navigation = useNavigation();
  const { state } = useApp();
  const { isLoggedIn, user } = state;

  // Khởi tạo ngay với mock data → màn hình đẹp tức thì
  const [movies,    setMovies]    = useState(MOCK_MOVIES);
  const [showtimes, setShowtimes] = useState(MOCK_SHOWTIMES);
  const [loading,   setLoading]   = useState(false);

  useEffect(() => {
    // Load từ Firebase ở background — nếu thành công thì cập nhật
    setLoading(true);
    Promise.all([MovieController.getMovies(), MovieController.getShowtimes()])
      .then(([m, s]) => {
        if (m?.length) setMovies(m);
        if (s?.length) setShowtimes(s);
      })
      .catch(() => { /* Giữ mock data nếu Firebase lỗi */ })
      .finally(() => setLoading(false));
  }, []);

  const upcomingShowtimes = showtimes.slice(0, 3);

  return (
    <View style={styles.container}>
      <Header
        title={isLoggedIn ? `Xin chào ${user?.fullName?.split(' ').pop()} 🌸` : 'CinemaApp 🎬'}
        subtitle="Đặt vé xem phim dễ dàng"
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Firebase badge */}
        <View style={styles.firebaseBadge}>
          <Text style={styles.firebaseIcon}>🔥</Text>
          <Text style={styles.firebaseText}>Powered by Firebase — Realtime sync</Text>
          {loading && <ActivityIndicator size="small" color="#E65100" style={{ marginLeft: 8 }} />}
        </View>

        {/* Phim nổi bật */}
        <Text style={styles.sectionTitle}>🎬 Phim đang chiếu</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
          {movies.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={styles.movieCard}
              onPress={() => navigation.navigate('MovieDetail', { movieId: m.id })}
            >
              <Image source={{ uri: m.posterUrl }} style={styles.poster} resizeMode="cover" />
              <View style={styles.movieOverlay}>
                <Text style={styles.movieRating}>⭐ {m.rating}</Text>
              </View>
              <View style={styles.movieInfo}>
                <Text style={styles.movieTitle} numberOfLines={1}>{m.title}</Text>
                <View style={[styles.genreBadge, { backgroundColor: MovieController.genreColor(m.genre) }]}>
                  <Text style={styles.genreText}>{m.genre}</Text>
                </View>
                <Text style={styles.duration}>{m.duration} phút</Text>
                <Text style={styles.price}>{MovieController.formatPrice(m.basePrice)}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Suất chiếu sắp tới */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>🕒 Suất chiếu sắp tới</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Main', { screen: 'Showtimes' })}>
            <Text style={styles.seeAll}>Xem tất cả →</Text>
          </TouchableOpacity>
        </View>

        {upcomingShowtimes.map((s) => (
          <TouchableOpacity
            key={s.id}
            style={styles.showtimeCard}
            onPress={() => navigation.navigate('SeatBooking', { showtimeId: s.id })}
          >
            <Image source={{ uri: s.posterUrl }} style={styles.showtimeThumb} resizeMode="cover" />
            <View style={styles.showtimeBody}>
              <Text style={styles.showtimeMovie} numberOfLines={1}>{s.movieTitle}</Text>
              <Text style={styles.showtimeMeta}>{s.theaterName}</Text>
              <Text style={styles.showtimeTime}>{MovieController.formatTime(s.startTime)}</Text>
              <View style={styles.showtimeTags}>
                <View style={[styles.formatTag, s.format === 'IMAX' && styles.tagIMAX, s.format === '4DX' && styles.tag4DX]}>
                  <Text style={styles.formatTagText}>{s.format}</Text>
                </View>
                <Text style={styles.showtimeSeats}>🪑 {s.availableSeats} ghế trống</Text>
              </View>
            </View>
            <View style={styles.showtimeRight}>
              <Text style={styles.showtimePrice}>{MovieController.formatPrice(s.basePrice)}</Text>
              <View style={styles.bookBtn}>
                <Text style={styles.bookText}>Đặt vé</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* Quick actions */}
        <Text style={styles.sectionTitle}>⚡ Khám phá</Text>
        <View style={styles.quickRow}>
          {[
            { label: 'Tất cả phim',  icon: '🎞️', screen: 'Movies' },
            { label: 'Rạp chiếu',   icon: '🏛️', screen: 'Theaters' },
            { label: 'Lịch chiếu',  icon: '📅', screen: 'Showtimes' },
            { label: 'Vé của tôi',  icon: '🎟️', screen: 'Tickets' },
          ].map((q) => (
            <TouchableOpacity
              key={q.screen}
              style={styles.quickCard}
              onPress={() => navigation.navigate('Main', { screen: q.screen })}
            >
              <Text style={styles.quickIcon}>{q.icon}</Text>
              <Text style={styles.quickLabel}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: COLORS.background },
  scroll:      { padding: 16, paddingBottom: 120 },

  firebaseBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF3E0', borderRadius: 12, padding: 10,
    borderWidth: 1, borderColor: '#FFB74D', marginBottom: 16,
  },
  firebaseIcon: { fontSize: 16, marginRight: 8 },
  firebaseText: { color: '#E65100', fontWeight: '700', fontSize: FONTS.sizes.xs, flex: 1 },

  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '900', color: COLORS.text.primary, marginBottom: 12, marginTop: 4 },
  sectionRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  seeAll:       { color: COLORS.primary, fontWeight: '800', fontSize: FONTS.sizes.sm },

  hList: { paddingBottom: 8 },
  movieCard: {
    width: 148, marginRight: 12, backgroundColor: COLORS.surface,
    borderRadius: 18, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12, shadowRadius: 8, elevation: 5,
  },
  poster:      { width: '100%', height: 200 },
  movieOverlay: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 8,
    paddingHorizontal: 6, paddingVertical: 3,
  },
  movieRating:  { color: '#fff', fontWeight: '900', fontSize: 11 },
  movieInfo:   { padding: 10 },
  movieTitle:  { fontWeight: '800', color: COLORS.text.primary, fontSize: FONTS.sizes.sm, marginBottom: 5 },
  genreBadge:  { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3, alignSelf: 'flex-start', marginBottom: 4 },
  genreText:   { color: '#fff', fontSize: 9, fontWeight: '800' },
  duration:    { color: COLORS.text.secondary, fontSize: 11, fontWeight: '600' },
  price:       { color: COLORS.primary, fontWeight: '900', marginTop: 4, fontSize: FONTS.sizes.sm },

  showtimeCard: {
    backgroundColor: COLORS.surface, borderRadius: 16,
    marginBottom: 10, flexDirection: 'row', overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 6, elevation: 3,
  },
  showtimeThumb:  { width: 80, height: 100 },
  showtimeBody:   { flex: 1, padding: 10, justifyContent: 'center' },
  showtimeRight:  { padding: 10, alignItems: 'flex-end', justifyContent: 'space-between' },
  showtimeMovie:  { fontWeight: '900', color: COLORS.text.primary, fontSize: FONTS.sizes.sm },
  showtimeMeta:   { color: COLORS.text.secondary, fontWeight: '600', marginTop: 2, fontSize: 11 },
  showtimeTime:   { color: COLORS.text.primary, fontWeight: '700', marginTop: 4, fontSize: 11 },
  showtimeTags:   { flexDirection: 'row', alignItems: 'center', marginTop: 5, gap: 6 },
  formatTag:      { backgroundColor: COLORS.secondary, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  tagIMAX:        { backgroundColor: '#1565C0' },
  tag4DX:         { backgroundColor: '#6A1B9A' },
  formatTagText:  { color: '#fff', fontSize: 9, fontWeight: '900' },
  showtimeSeats:  { color: '#2E7D32', fontSize: 10, fontWeight: '700' },
  showtimePrice:  { color: COLORS.primary, fontWeight: '900', fontSize: FONTS.sizes.sm },
  bookBtn: {
    backgroundColor: COLORS.primary, borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 5, marginTop: 4,
  },
  bookText: { color: COLORS.surface, fontWeight: '900', fontSize: 11 },

  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  quickCard: {
    width: '46%', backgroundColor: COLORS.surface, borderRadius: 14,
    padding: 16, alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 6, elevation: 3,
  },
  quickIcon:  { fontSize: 30, marginBottom: 8 },
  quickLabel: { fontWeight: '800', color: COLORS.text.primary, fontSize: FONTS.sizes.sm, textAlign: 'center' },
});
