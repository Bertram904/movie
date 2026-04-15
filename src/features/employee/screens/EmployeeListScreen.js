import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Modal, TextInput, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../../constants/colors';
import { getDatabase } from '../../../core/db';

export default function EmployeeListScreen() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [position, setPosition] = useState('');
  const [salary, setSalary] = useState('');

  const fetchEmployees = useCallback(async () => {
    try {
      const db = getDatabase();
      const result = await db.getAllAsync("SELECT * FROM employees ORDER BY id DESC");
      setEmployees(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleAddEmployee = async () => {
    if (!name || !salary) {
      Alert.alert("Lỗi", "Vui lòng nhập tên và mức lương");
      return;
    }
    const parsedSalary = parseFloat(salary);
    if (Number.isNaN(parsedSalary) || parsedSalary <= 0) {
      Alert.alert("Lỗi", "Mức lương/ngày phải là số lớn hơn 0");
      return;
    }

    try {
      const db = getDatabase();
      await db.runAsync(
        "INSERT INTO employees (name, phone, position, salary_per_day) VALUES (?, ?, ?, ?)",
        [name.trim(), phone.trim(), position.trim(), parsedSalary]
      );
      setModalVisible(false);
      setName('');
      setPhone('');
      setPosition('');
      setSalary('');
      fetchEmployees();
    } catch (_e) {
      Alert.alert("Lỗi", "Không thể thêm nhân viên");
    }
  };

  const handleDeleteEmployee = async (employee) => {
    Alert.alert(
      "Xóa nhân viên",
      `Bạn có chắc muốn xóa ${employee.name}? Dữ liệu chấm công liên quan cũng sẽ bị xóa.`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              const db = getDatabase();
              await db.withTransactionAsync(async () => {
                await db.runAsync("DELETE FROM attendance WHERE employee_id = ?", [employee.id]);
                await db.runAsync("DELETE FROM employees WHERE id = ?", [employee.id]);
              });
              fetchEmployees();
            } catch (_error) {
              Alert.alert("Lỗi", "Không thể xóa nhân viên");
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.9} onLongPress={() => handleDeleteEmployee(item)}>
      <View style={styles.cardHeader}>
        <Ionicons name="person-circle" size={40} color={COLORS.primary} />
        <View style={styles.cardTitleContainer}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.position}>{item.position || 'Chưa định rõ'}</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.info}><Ionicons name="call" size={14} /> {item.phone || 'Chưa cập nhật'}</Text>
        <Text style={styles.salary}><Ionicons name="cash" size={14} /> {item.salary_per_day.toLocaleString()} VNĐ / ngày</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Quản lý nhân viên</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>
      <Text style={styles.helperText}>Nhấn giữ một nhân viên để xóa khỏi hệ thống</Text>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={employees}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.emptyText}>Chưa có nhân viên nào</Text>}
        />
      )}

      <Modal animationType="slide" transparent={true} visible={modalVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Thêm nhân viên mới</Text>
            
            <TextInput style={styles.input} placeholder="Họ và tên" value={name} onChangeText={setName} />
            <TextInput style={styles.input} placeholder="Số điện thoại" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <TextInput style={styles.input} placeholder="Vị trí / Chức vụ" value={position} onChangeText={setPosition} />
            <TextInput style={styles.input} placeholder="Lương mỗi ngày (VNĐ)" value={salary} onChangeText={setSalary} keyboardType="numeric" />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.btn, styles.btnCancel]} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnSave]} onPress={handleAddEmployee}>
                <Text style={styles.btnText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    padding: 20, paddingTop: 60, backgroundColor: COLORS.surface,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.text.primary },
  addButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  helperText: { marginTop: 10, marginHorizontal: 20, color: COLORS.text.secondary, fontSize: 12 },
  list: { padding: 15, paddingBottom: 100 },
  card: {
    backgroundColor: COLORS.surface, borderRadius: 12, padding: 15, marginBottom: 15,
    borderWidth: 1, borderColor: COLORS.border,
    shadowColor: '#0F172A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  cardTitleContainer: { marginLeft: 10 },
  name: { fontSize: 18, fontWeight: 'bold', color: COLORS.text.primary },
  position: { fontSize: 14, color: COLORS.text.secondary },
  cardBody: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10 },
  info: { fontSize: 14, color: COLORS.text.secondary, marginBottom: 4 },
  salary: { fontSize: 14, color: COLORS.primary, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 50, color: COLORS.text.light },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(2,6,23,0.35)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: 'white', borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, color: COLORS.text.primary, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, marginBottom: 15 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  btn: { flex: 0.45, padding: 15, borderRadius: 10, alignItems: 'center' },
  btnCancel: { backgroundColor: COLORS.text.light },
  btnSave: { backgroundColor: COLORS.primary },
  btnText: { color: 'white', fontWeight: 'bold' },
});
