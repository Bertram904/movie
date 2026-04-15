import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, FlatList, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../../constants/colors';
import { ensureDailyCode, getDatabase, getTodayDateString } from '../../../core/db';

export default function AttendanceScreen() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [code, setCode] = useState('');
  const [dailyCode, setDailyCode] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const db = getDatabase();
      const empRes = await db.getAllAsync("SELECT * FROM employees");
      setEmployees(empRes);
      if (selectedEmployee && !empRes.some((emp) => emp.id === selectedEmployee.id)) {
        setSelectedEmployee(null);
      }

      const codeData = await ensureDailyCode();
      setDailyCode(codeData.code);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const handleCheckIn = async () => {
    if (!selectedEmployee) {
      Alert.alert("Thông báo", "Vui lòng chọn nhân viên");
      return;
    }
    if (code !== dailyCode) {
      Alert.alert("Lỗi", "Mã check-in không đúng");
      return;
    }

    try {
      const db = getDatabase();
      const today = getTodayDateString();
      
      // Check if already checked in today
      const existing = await db.getFirstAsync(
        "SELECT id FROM attendance WHERE employee_id = ? AND date = ?",
        [selectedEmployee.id, today]
      );

      if (existing) {
        Alert.alert("Thông báo", "Bạn đã điểm danh hôm nay rồi");
        return;
      }

      await db.runAsync(
        "INSERT INTO attendance (employee_id, date, check_in_time, status) VALUES (?, ?, ?, ?)",
        [selectedEmployee.id, today, new Date().toLocaleTimeString(), 'present']
      );

      Alert.alert("Thành công", `Chào ${selectedEmployee.name}, bạn đã điểm danh thành công!`);
      setCode('');
      setSelectedEmployee(null);
    } catch (_e) {
      Alert.alert("Lỗi", "Không thể thực hiện điểm danh");
    }
  };

  const renderEmployeeItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.empItem, selectedEmployee?.id === item.id && styles.empItemSelected]} 
      onPress={() => setSelectedEmployee(item)}
    >
      <Ionicons name="person" size={20} color={selectedEmployee?.id === item.id ? 'white' : COLORS.primary} />
      <Text style={[styles.empName, selectedEmployee?.id === item.id && styles.empNameSelected]}>{item.name}</Text>
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator size="large" color={COLORS.primary} style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Điểm danh hàng ngày</Text>
        <Text style={styles.subtitle}>Mã check-in hôm nay đã được hệ thống phát hành</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.codeBadge}>
          <Ionicons name="key-outline" size={18} color={COLORS.primary} />
          <Text style={styles.codeBadgeText}>Mã hôm nay: {dailyCode || '----'}</Text>
        </View>
        <Text style={styles.label}>1. Chọn tên nhân viên:</Text>
        <FlatList
          data={employees}
          renderItem={renderEmployeeItem}
          keyExtractor={(item) => item.id.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.empList}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        />

        {selectedEmployee && (
          <View style={styles.checkInArea}>
            <Text style={styles.welcomeText}>Xin chào, <Text style={{fontWeight:'bold'}}>{selectedEmployee.name}</Text></Text>
            <Text style={styles.label}>2. Nhập mã check-in:</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập mã 4 số"
              value={code}
              onChangeText={setCode}
              keyboardType="numeric"
              maxLength={4}
              secureTextEntry
            />
            <TouchableOpacity style={styles.checkInBtn} onPress={handleCheckIn}>
              <Text style={styles.checkInBtnText}>XÁC NHẬN CHẤM CÔNG</Text>
              <Ionicons name="checkmark-circle" size={24} color="white" />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: 20, paddingTop: 60, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text.primary },
  subtitle: { marginTop: 6, color: COLORS.text.secondary, fontSize: 13 },
  content: { flex: 1, paddingTop: 20 },
  codeBadge: {
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#E3F2FD',
    borderWidth: 1,
    borderColor: '#BBDEFB',
    flexDirection: 'row',
    alignItems: 'center',
  },
  codeBadgeText: { color: COLORS.primary, fontWeight: '700', fontSize: 14, marginLeft: 8 },
  label: { fontSize: 16, fontWeight: '600', color: COLORS.text.secondary, marginLeft: 20, marginBottom: 10 },
  empList: { maxHeight: 60, marginBottom: 30 },
  empItem: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, 
    paddingHorizontal: 15, paddingVertical: 10, borderRadius: 25, marginRight: 10,
    borderWidth: 1, borderColor: COLORS.primary 
  },
  empItemSelected: { backgroundColor: COLORS.primary },
  empName: { marginLeft: 8, color: COLORS.primary, fontWeight: '600' },
  empNameSelected: { color: 'white' },
  checkInArea: { padding: 20, alignItems: 'center' },
  welcomeText: { fontSize: 18, color: COLORS.text.primary, marginBottom: 20 },
  input: { 
    width: '60%', textAlign: 'center', fontSize: 24, letterSpacing: 10, fontWeight: 'bold',
    borderBottomWidth: 2, borderBottomColor: COLORS.primary, padding: 10, marginBottom: 30
  },
  checkInBtn: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primary, 
    paddingHorizontal: 24, paddingVertical: 15, borderRadius: 30,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5
  },
  checkInBtnText: { color: 'white', fontSize: 15, fontWeight: 'bold', marginRight: 10 }
});
