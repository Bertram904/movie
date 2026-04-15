import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';
import { initDatabase, seedInitialData } from './src/core/db';

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        await initDatabase();
        await seedInitialData();
      } catch (e) {
        console.warn('[App] initialization error:', e?.message);
      } finally {
        setIsReady(true);
      }
    }
    prepare();
  }, []);

  if (!isReady) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color="#1E40AF" />
        <Text style={styles.title}>Hệ thống chấm công</Text>
        <Text style={styles.sub}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <AppProvider>
      <AppNavigator />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#F3F6FB', paddingHorizontal: 24,
  },
  title: { fontSize: 28, fontWeight: '800', color: '#1E293B', marginTop: 16 },
  sub:   { color: '#475569', marginTop: 10, fontWeight: '600' },
});
