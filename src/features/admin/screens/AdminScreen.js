import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../../constants/colors';
import { ensureDailyCode, getDatabase, getTodayDateString } from '../../../core/db';

export default function AdminScreen() {
  const [code, setCode] = useState('');
  const [codeDate, setCodeDate] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCode = useCallback(async () => {
    try {
      const result = await ensureDailyCode();
      setCode(result.code);
      setCodeDate(result.date);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCode();
  }, [fetchCode]);

  const handleUpdateCode = async () => {
    if (code.length < 4) {
      Alert.alert("Lỗi", "Mã check-in phải có ít nhất 4 ký tự");
      return;
    }

    try {
      const db = getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync("INSERT OR REPLACE INTO configs (key, value) VALUES ('daily_code', ?)", [code]);
        await db.runAsync(
          "INSERT OR REPLACE INTO configs (key, value) VALUES ('daily_code_date', ?)",
          [getTodayDateString()]
        );
      });
      setCodeDate(getTodayDateString());
      Alert.alert("Thành công", "Đã cập nhật mã check-in mới cho hôm nay");
    } catch (_e) {
      Alert.alert("Lỗi", "Không thể cập nhật mã");
    }
  };

  const generateRandomCode = () => {
    const random = Math.floor(1000 + Math.random() * 9000).toString();
    setCode(random);
  };

  if (loading) return <ActivityIndicator size="large" color={COLORS.primary} style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Quản trị hệ thống</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cấu hình mã check-in hôm nay</Text>
          <Text style={styles.sectionDesc}>Mã này nhân viên sẽ nhập khi điểm danh hàng ngày.</Text>
          <Text style={styles.dateText}>Ngày hiệu lực: {codeDate || getTodayDateString()}</Text>
          
          <View style={styles.codeContainer}>
            <TextInput
              style={styles.input}
              value={code}
              onChangeText={setCode}
              placeholder="0000"
              keyboardType="numeric"
              maxLength={6}
            />
            <TouchableOpacity style={styles.refreshBtn} onPress={generateRandomCode}>
              <Ionicons name="shuffle" size={24} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateCode}>
            <Text style={styles.saveBtnText}>CẬP NHẬT MÃ MỚI</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { marginTop: 40 }]}>
          <Text style={styles.sectionTitle}>Thông tin ứng dụng</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phiên bản</Text>
            <Text style={styles.infoValue}>1.0.0 (Bản Doanh nghiệp)</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Môi trường vận hành</Text>
            <Text style={styles.infoValue}>Dữ liệu nội bộ bảo mật</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: 20, paddingTop: 60, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text.primary },
  content: { padding: 20 },
  section: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text.primary, marginBottom: 5 },
  sectionDesc: { fontSize: 13, color: COLORS.text.secondary, marginBottom: 20 },
  dateText: { color: COLORS.text.secondary, fontSize: 13, marginBottom: 12 },
  codeContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  input: { 
    flex: 1, backgroundColor: COLORS.background, borderRadius: 10, padding: 15, 
    fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: COLORS.primary, letterSpacing: 5
  },
  refreshBtn: { marginLeft: 15, padding: 10 },
  saveBtn: { backgroundColor: COLORS.primary, padding: 18, borderRadius: 12, alignItems: 'center' },
  saveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingBottom: 10 },
  infoLabel: { color: COLORS.text.secondary },
  infoValue: { color: COLORS.text.primary, fontWeight: '600' }
});
