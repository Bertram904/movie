import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../../constants/colors';
import { getDatabase } from '../../../core/db';

function getMonthRange(baseDate) {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0);
  return { start, end };
}

function formatYmd(date) {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 10);
}

function getWorkingDaysInMonth(baseDate) {
  const { start, end } = getMonthRange(baseDate);
  const now = new Date();
  const maxDate = now < end ? now : end;
  let total = 0;
  const d = new Date(start);
  while (d <= maxDate) {
    const day = d.getDay();
    if (day !== 0) total += 1;
    d.setDate(d.getDate() + 1);
  }
  return total;
}

function getMonthLabel(date) {
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  return `Tháng ${month}/${date.getFullYear()}`;
}

function useDebouncedValue(value, delayMs) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}

export default function StatisticsScreen() {
  const [stats, setStats] = useState([]);
  const [summary, setSummary] = useState({
    employees: 0,
    payrollDays: 0,
    expectedDays: 0,
    totalSalary: 0,
    attendanceRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [listLoading, setListLoading] = useState(false);
  const [monthCursor, setMonthCursor] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery.trim(), 320);
  const [selected, setSelected] = useState(null);
  const searchRef = useRef(null);

  const monthLabel = useMemo(() => getMonthLabel(monthCursor), [monthCursor]);

  const moveMonth = (delta) => {
    setMonthCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const formatCurrency = (value) => `${(value || 0).toLocaleString('vi-VN')} VNĐ`;

  const fetchSummary = useCallback(async () => {
    const db = getDatabase();
    const { start, end } = getMonthRange(monthCursor);
    const from = formatYmd(start);
    const to = formatYmd(end);
    const workingDays = getWorkingDaysInMonth(monthCursor);

    const row = await db.getFirstAsync(
      `
      SELECT
        COUNT(*) AS emp_count,
        COALESCE(SUM(day_count), 0) AS payroll_days,
        COALESCE(SUM(day_count * salary_per_day), 0) AS total_salary
      FROM (
        SELECT
          e.id,
          e.salary_per_day,
          COUNT(DISTINCT a.date) AS day_count
        FROM employees e
        LEFT JOIN attendance a
          ON e.id = a.employee_id
          AND a.date >= ?
          AND a.date <= ?
        GROUP BY e.id
      ) AS per_employee
      `,
      [from, to]
    );

    const empCount = row?.emp_count || 0;
    const payrollDays = row?.payroll_days || 0;
    const totalSalary = row?.total_salary || 0;
    const expectedDaysAll = workingDays * empCount;
    const attendanceRateAll = expectedDaysAll > 0 ? (payrollDays / expectedDaysAll) * 100 : 0;

    setSummary({
      employees: empCount,
      payrollDays,
      expectedDays: expectedDaysAll,
      totalSalary,
      attendanceRate: attendanceRateAll,
    });
  }, [monthCursor]);

  const fetchList = useCallback(async () => {
    const db = getDatabase();
    const { start, end } = getMonthRange(monthCursor);
    const from = formatYmd(start);
    const to = formatYmd(end);
    const workingDays = getWorkingDaysInMonth(monthCursor);
    const q = debouncedSearch;
    const limit = q.length > 0 ? 200 : 50;

    const baseSql = `
      SELECT
        e.id,
        e.name,
        e.position,
        e.salary_per_day,
        COUNT(DISTINCT a.date) AS total_days,
        MAX(a.date) AS latest_attendance,
        (COUNT(DISTINCT a.date) * e.salary_per_day) AS total_salary
      FROM employees e
      LEFT JOIN attendance a
        ON e.id = a.employee_id
        AND a.date >= ?
        AND a.date <= ?
      WHERE (? = '' OR e.name LIKE '%' || ? || '%' COLLATE NOCASE)
      GROUP BY e.id
    `;

    const orderSql =
      q.length === 0
        ? `${baseSql} ORDER BY e.name COLLATE NOCASE ASC LIMIT ?`
        : `${baseSql} ORDER BY total_salary DESC, total_days DESC LIMIT ?`;

    const rows = await db.getAllAsync(orderSql, [from, to, q, q, limit]);

    const transformed = rows.map((item) => {
      const expectedDays = workingDays;
      const workedDays = item.total_days || 0;
      const missingDays = Math.max(expectedDays - workedDays, 0);
      const attendanceRate = expectedDays > 0 ? (workedDays / expectedDays) * 100 : 0;
      const deduction = missingDays * (item.salary_per_day || 0);
      return {
        ...item,
        expected_days: expectedDays,
        missing_days: missingDays,
        attendance_rate: attendanceRate,
        deduction,
      };
    });
    setStats(transformed);
  }, [monthCursor, debouncedSearch]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        await fetchSummary();
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchSummary]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setListLoading(true);
      try {
        await fetchList();
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setListLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchList]);

  const onRefresh = useCallback(async () => {
    setLoading(true);
    setListLoading(true);
    try {
      await fetchSummary();
      await fetchList();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setListLoading(false);
    }
  }, [fetchSummary, fetchList]);

  const renderSummary = () => (
    <View style={styles.summaryContainer}>
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { flex: 1, marginRight: 6 }]}>
          <Text style={styles.summaryLabel}>Nhân sự tính lương</Text>
          <Text style={styles.summaryValue}>{summary.employees.toLocaleString('vi-VN')}</Text>
        </View>
        <View style={[styles.summaryCard, { flex: 1, marginLeft: 6 }]}>
          <Text style={styles.summaryLabel}>Tỷ lệ chuyên cần</Text>
          <Text style={styles.summaryValue}>{summary.attendanceRate.toFixed(1)}%</Text>
        </View>
      </View>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Ngày công thực tế / kỳ vọng</Text>
        <Text style={styles.summaryValue}>
          {summary.payrollDays.toLocaleString('vi-VN')} / {summary.expectedDays.toLocaleString('vi-VN')}
        </Text>
      </View>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Tổng quỹ lương dự kiến</Text>
        <Text style={styles.summaryMoney}>{formatCurrency(summary.totalSalary)}</Text>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={20} color={COLORS.text.light} style={styles.searchIcon} />
        <TextInput
          ref={searchRef}
          style={styles.searchInput}
          placeholder="Tìm theo tên nhân viên..."
          placeholderTextColor={COLORS.text.light}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          onSubmitEditing={() => {}}
        />
        {searchQuery.length > 0 ? (
          <TouchableOpacity
            onPress={() => setSearchQuery('')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close-circle" size={22} color={COLORS.text.light} />
          </TouchableOpacity>
        ) : null}
      </View>
      <Text style={styles.searchHint}>
        {debouncedSearch.length === 0
          ? 'Đang hiển thị tối đa 50 nhân viên (A→Z). Nhập tên để lọc nhanh trong toàn bộ danh sách.'
          : `Kết quả tìm kiếm (tối đa 200 dòng) cho “${debouncedSearch}”.`}
      </Text>
    </View>
  );

  const renderRow = ({ item }) => (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.85}
      onPress={() => setSelected(item)}
    >
      <View style={styles.rowAvatar}>
        <Text style={styles.rowAvatarText}>{(item.name || '?').charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.rowMain}>
        <View style={styles.rowTitleRow}>
          <Text style={styles.rowName} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.rateBadge}>
            <Text style={styles.rateBadgeText}>{item.attendance_rate.toFixed(0)}%</Text>
          </View>
        </View>
        <Text style={styles.rowPosition} numberOfLines={1}>
          {item.position || 'Nhân viên'}
        </Text>
        <Text style={styles.rowMoney} numberOfLines={1}>
          Lương kỳ: {formatCurrency(item.total_salary)}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.text.light} />
    </TouchableOpacity>
  );

  const listEmptyText =
    debouncedSearch.length > 0
      ? 'Không tìm thấy nhân viên phù hợp.'
      : 'Chưa có nhân viên trong hệ thống.';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Thống công & tính lương</Text>
        <View style={styles.periodRow}>
          <TouchableOpacity style={styles.periodBtn} onPress={() => moveMonth(-1)}>
            <Ionicons name="chevron-back" size={16} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.periodText}>{monthLabel}</Text>
          <TouchableOpacity style={styles.periodBtn} onPress={() => moveMonth(1)}>
            <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onRefresh} style={styles.refreshBtn}>
            <Ionicons name="refresh-circle" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {(loading || listLoading) && stats.length === 0 ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={stats}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderRow}
          ListHeaderComponent={renderSummary}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Text style={styles.emptyText}>{listEmptyText}</Text>}
          initialNumToRender={12}
          maxToRenderPerBatch={16}
          windowSize={8}
          removeClippedSubviews
          ListFooterComponent={
            listLoading ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 16 }} />
            ) : null
          }
        />
      )}

      <Modal visible={!!selected} animationType="slide" transparent onRequestClose={() => setSelected(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chi tiết nhân viên</Text>
              <TouchableOpacity onPress={() => setSelected(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close" size={26} color={COLORS.text.secondary} />
              </TouchableOpacity>
            </View>
            {selected ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalName}>{selected.name}</Text>
                <Text style={styles.modalSub}>{selected.position || 'Nhân viên'}</Text>
                <Text style={styles.modalPeriod}>Kỳ: {monthLabel}</Text>

                <View style={styles.modalGrid}>
                  <View style={styles.modalCell}>
                    <Text style={styles.modalLabel}>Công thực tế</Text>
                    <Text style={styles.modalValue}>{selected.total_days}</Text>
                  </View>
                  <View style={styles.modalCell}>
                    <Text style={styles.modalLabel}>Công kỳ vọng</Text>
                    <Text style={styles.modalValue}>{selected.expected_days}</Text>
                  </View>
                  <View style={styles.modalCell}>
                    <Text style={styles.modalLabel}>Công thiếu</Text>
                    <Text style={[styles.modalValue, { color: COLORS.warning }]}>{selected.missing_days}</Text>
                  </View>
                  <View style={styles.modalCell}>
                    <Text style={styles.modalLabel}>Tỷ lệ chuyên cần</Text>
                    <Text style={styles.modalValue}>{selected.attendance_rate.toFixed(1)}%</Text>
                  </View>
                  <View style={styles.modalCell}>
                    <Text style={styles.modalLabel}>Lương/ngày</Text>
                    <Text style={styles.modalValueSmall}>{formatCurrency(selected.salary_per_day)}</Text>
                  </View>
                  <View style={styles.modalCell}>
                    <Text style={styles.modalLabel}>Check-in gần nhất</Text>
                    <Text style={styles.modalValueSmall}>{selected.latest_attendance || 'Chưa có'}</Text>
                  </View>
                </View>

                <View style={styles.modalDivider} />

                <View style={styles.modalMoneyRow}>
                  <Text style={styles.modalMoneyLabel}>Lương theo công</Text>
                  <Text style={styles.modalMoneyGreen}>{formatCurrency(selected.total_salary)}</Text>
                </View>
                <View style={styles.modalMoneyRow}>
                  <Text style={styles.modalMoneyLabel}>Khấu trừ tham chiếu (thiếu công)</Text>
                  <Text style={styles.modalMoneyRed}>{formatCurrency(selected.deduction)}</Text>
                </View>
                <Text style={styles.modalFootnote}>
                  Khấu trừ tham chiếu = công thiếu × lương/ngày (ước tính quản trị, chưa gồm phép/tăng ca).
                </Text>
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary, letterSpacing: -0.3 },
  periodRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  periodBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  periodText: { marginHorizontal: 12, color: COLORS.text.primary, fontWeight: '700', fontSize: 14 },
  refreshBtn: { marginLeft: 'auto' },
  summaryContainer: { paddingTop: 8, paddingBottom: 6 },
  summaryRow: { flexDirection: 'row', marginBottom: 10 },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  summaryLabel: { color: COLORS.text.secondary, fontSize: 11, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  summaryValue: { color: COLORS.text.primary, fontSize: 20, fontWeight: '700' },
  summaryMoney: { color: COLORS.success, fontSize: 18, fontWeight: '700' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    marginTop: 4,
    marginBottom: 8,
  },
  searchIcon: { marginRight: 4 },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text.primary,
    fontWeight: '500',
  },
  searchHint: { fontSize: 12, color: COLORS.text.secondary, lineHeight: 18, marginBottom: 4 },
  list: { paddingHorizontal: 15, paddingBottom: 110 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  rowAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowAvatarText: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  rowMain: { flex: 1, minWidth: 0 },
  rowTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  rowName: { flex: 1, fontSize: 16, fontWeight: '700', color: COLORS.text.primary },
  rowPosition: { fontSize: 13, color: COLORS.text.secondary, marginTop: 2 },
  rowMoney: { fontSize: 13, color: COLORS.primary, fontWeight: '600', marginTop: 6 },
  rateBadge: { backgroundColor: COLORS.secondary, borderRadius: 20, paddingVertical: 3, paddingHorizontal: 8 },
  rateBadgeText: { color: COLORS.primary, fontWeight: '700', fontSize: 11 },
  emptyText: { textAlign: 'center', marginTop: 36, color: COLORS.text.light, paddingHorizontal: 24 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
    maxHeight: '88%',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text.primary },
  modalName: { fontSize: 22, fontWeight: '800', color: COLORS.text.primary, marginTop: 4 },
  modalSub: { fontSize: 14, color: COLORS.text.secondary, marginTop: 4 },
  modalPeriod: { fontSize: 12, color: COLORS.text.light, marginTop: 8, fontWeight: '600' },
  modalGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 16 },
  modalCell: { width: '48%', marginBottom: 14 },
  modalLabel: { fontSize: 11, color: COLORS.text.secondary, textTransform: 'uppercase', marginBottom: 4 },
  modalValue: { fontSize: 17, fontWeight: '800', color: COLORS.text.primary },
  modalValueSmall: { fontSize: 14, fontWeight: '700', color: COLORS.text.primary },
  modalDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },
  modalMoneyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  modalMoneyLabel: { flex: 1, fontSize: 14, color: COLORS.text.secondary, paddingRight: 12 },
  modalMoneyGreen: { fontSize: 16, fontWeight: '800', color: COLORS.success },
  modalMoneyRed: { fontSize: 16, fontWeight: '800', color: COLORS.error },
  modalFootnote: { fontSize: 12, color: COLORS.text.secondary, lineHeight: 18, marginTop: 8 },
});
