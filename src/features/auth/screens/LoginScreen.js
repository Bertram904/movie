// ============================================================
//  src/features/auth/screens/LoginScreen.js
//  Firebase Auth — Đăng nhập / Đăng ký bằng Email + Password
// ============================================================
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../../constants/colors';
import { FONTS } from '../../../constants/fonts';
import AuthController from '../controllers/AuthController';
import { loginAction, useApp } from '../../../context/AppContext';
import { registerForPushNotifications } from '../../../core/notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_KEY = '@movie/session_user';

export default function LoginScreen() {
  const navigation = useNavigation();
  const { dispatch } = useApp();

  const [mode, setMode]           = useState('login'); // 'login' | 'register'
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [fullName, setFullName]   = useState('');
  const [loading, setLoading]     = useState(false);
  const [showPass, setShowPass]   = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Thiếu thông tin', 'Nhập đầy đủ email và mật khẩu nha 💕');
      return;
    }
    if (mode === 'register' && !fullName.trim()) {
      Alert.alert('Thiếu tên', 'Nhập họ tên của bạn nha!');
      return;
    }

    setLoading(true);
    const res = mode === 'login'
      ? await AuthController.login(email, password)
      : await AuthController.register(email, password, fullName);
    setLoading(false);

    if (!res.success) {
      Alert.alert('Ôi không!', res.message);
      return;
    }

    // Lưu session + dispatch vào Context
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(res.user));
    dispatch(loginAction(res.user));

    // Đăng ký push notification
    await registerForPushNotifications(res.user.uid);

    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.wrapper}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>🌸</Text>
            <Text style={styles.backText}>Trở lại</Text>
          </TouchableOpacity>
        </View>

        {/* Logo / Title */}
        <View style={styles.hero}>
          <Text style={styles.emoji}>🎬</Text>
          <Text style={styles.appName}>CinemaApp</Text>
          <Text style={styles.tagline}>Đặt vé xem phim — nhanh, gọn, xinh!</Text>
        </View>

        {/* Tab toggle */}
        <View style={styles.tabRow}>
          {['login', 'register'].map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.tab, mode === m && styles.tabActive]}
              onPress={() => setMode(m)}
            >
              <Text style={[styles.tabText, mode === m && styles.tabTextActive]}>
                {m === 'login' ? 'Đăng nhập' : 'Đăng ký'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Form */}
        <View style={styles.card}>
          {mode === 'register' && (
            <View style={styles.fieldWrap}>
              <Text style={styles.label}>Họ và tên</Text>
              <TextInput
                style={styles.input}
                placeholder="Ví dụ: Nguyễn Thị A"
                placeholderTextColor={COLORS.text.light}
                value={fullName}
                onChangeText={setFullName}
              />
            </View>
          )}

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={COLORS.text.light}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Mật khẩu</Text>
            <View style={styles.passRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder={mode === 'register' ? 'Ít nhất 6 ký tự' : 'Nhập mật khẩu'}
                placeholderTextColor={COLORS.text.light}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPass((v) => !v)}
              >
                <Text style={styles.eyeIcon}>{showPass ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, loading && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color={COLORS.surface} />
              : <Text style={styles.submitText}>
                  {mode === 'login' ? 'Đăng nhập 💖' : 'Tạo tài khoản 🌸'}
                </Text>}
          </TouchableOpacity>

          {/* Info box về Firebase */}
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>🔥 Firebase Authentication</Text>
            <Text style={styles.infoText}>
              Tài khoản được xác thực bởi Firebase — an toàn và đồng bộ đa thiết bị.
              Đặt vé được lưu trên Cloud Firestore thời gian thực!
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: COLORS.background },
  scroll:  { padding: 20, paddingBottom: 60 },
  topBar:  { marginBottom: 10 },
  backBtn: { flexDirection: 'row', alignItems: 'center' },
  backIcon:{ fontSize: 18, marginRight: 6 },
  backText:{ fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text.primary },

  hero: { alignItems: 'center', marginVertical: 24 },
  emoji:   { fontSize: 56 },
  appName: { fontSize: FONTS.sizes.xxxl, fontWeight: '900', color: COLORS.primary, marginTop: 8 },
  tagline: { fontSize: FONTS.sizes.sm, color: COLORS.text.secondary, marginTop: 4, fontWeight: '500' },

  tabRow: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: 16, padding: 4, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border },
  tab:    { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  tabActive: { backgroundColor: COLORS.primary },
  tabText:   { fontWeight: '700', color: COLORS.text.secondary, fontSize: FONTS.sizes.sm },
  tabTextActive: { color: COLORS.surface },

  card: { backgroundColor: COLORS.surface, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border, padding: 18 },

  fieldWrap: { marginBottom: 14 },
  label: { fontWeight: '800', color: COLORS.text.primary, marginBottom: 6, fontSize: FONTS.sizes.sm },
  input: {
    height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.border,
    backgroundColor: COLORS.background, paddingHorizontal: 14,
    color: COLORS.text.primary, fontWeight: '600', fontSize: FONTS.sizes.md,
  },
  passRow: { flexDirection: 'row', alignItems: 'center' },
  eyeBtn:  { paddingHorizontal: 12, height: 48, justifyContent: 'center', position: 'absolute', right: 0 },
  eyeIcon: { fontSize: 18 },

  submitBtn: {
    marginTop: 8, backgroundColor: COLORS.primary, borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  submitText: { color: COLORS.surface, fontWeight: '900', fontSize: FONTS.sizes.md },

  infoBox: {
    marginTop: 18, backgroundColor: '#FFF8F0', borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.warning, padding: 12,
  },
  infoTitle: { fontWeight: '900', color: '#E65100', marginBottom: 4, fontSize: FONTS.sizes.sm },
  infoText:  { color: COLORS.text.secondary, fontSize: FONTS.sizes.xs, lineHeight: 18, fontWeight: '500' },
});
