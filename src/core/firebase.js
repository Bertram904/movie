// ============================================================
//  src/core/firebase.js  —  Firebase App + Service Instances
//  Config từ google-services.json (project: mobile-9fbce)
//  Firebase JS SDK v12 + Expo React Native
// ============================================================
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey:            'AIzaSyAfoY-qSdEnx4paKrvB_w9fyo_xzclvILE',
  authDomain:        'mobile-9fbce.firebaseapp.com',
  databaseURL:       'https://mobile-9fbce-default-rtdb.firebaseio.com',
  projectId:         'mobile-9fbce',
  storageBucket:     'mobile-9fbce.firebasestorage.app',
  messagingSenderId: '687469691150',
  appId:             '1:687469691150:android:1715549e69bc375ccc975f',
};

// Khởi tạo app một lần duy nhất (an toàn với hot reload)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Auth với AsyncStorage persistence (giữ đăng nhập sau khi tắt app)
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (_e) {
  // Đã initialize rồi (hot reload) → dùng lại
  auth = getAuth(app);
}

export { auth };
export const db = getFirestore(app);
export default app;
