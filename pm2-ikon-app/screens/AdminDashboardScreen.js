import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppBadge from '../components/AppBadge';
import AppCard from '../components/AppCard';
import ErrorBanner from '../components/ErrorBanner';
import SkeletonCard from '../components/SkeletonCard';
import StateMessage from '../components/StateMessage';
import { useAspirasi } from '../contexts/AspirasiContext';
import { useTheme } from '../contexts/ThemeContext';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { formatTanggal, statusVariant } from '../utils/aspirasi';

const STATUSES = ['BARU', 'DIPROSES', 'SELESAI', 'DITOLAK'];

export default function AdminDashboardScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { items, categories, status, error, refreshing, refresh, load } =
    useAspirasi();
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    load({
      status: statusFilter || undefined,
      kategoriId: categoryFilter || undefined,
    });
  }, [statusFilter, categoryFilter, load]);

  const openDetail = useCallback(
    (item) => navigation.navigate('DetailAspirasiAdmin', { aspirasiId: item.id }),
    [navigation],
  );
  const renderItem = useCallback(
    ({ item }) => (
      <AppCard
        title={item.judul}
        subtitle={`${item.mahasiswa?.nama_lengkap || 'Mahasiswa'} • ${item.kategori?.nama_kategori || 'Kategori'}`}
        icon="inbox"
        onPress={() => openDetail(item)}
      >
        <View style={styles.row}>
          <AppBadge label={item.status} variant={statusVariant(item.status)} />
          <Text style={styles.caption}>{formatTanggal(item.created_at)}</Text>
        </View>
      </AppCard>
    ),
    [openDetail, styles],
  );

  const filters = (
    <View style={styles.filters}>
      <Text style={styles.heading}>Aspirasi Masuk</Text>
      <AppCard
        title="Akun Admin"
        subtitle="Lihat profil atau keluar dari akun."
        icon="user"
        onPress={() => navigation.navigate('Akun')}
      />
      <Text style={styles.label}>Filter status</Text>
      <View style={styles.chips}>
        <FilterChip
          label="Semua"
          selected={!statusFilter}
          onPress={() => setStatusFilter('')}
          styles={styles}
        />
        {STATUSES.map((value) => (
          <FilterChip
            key={value}
            label={value}
            selected={statusFilter === value}
            onPress={() =>
              setStatusFilter(statusFilter === value ? '' : value)
            }
            styles={styles}
          />
        ))}
      </View>
      <ErrorBanner message={status === 'success' ? error : ''} />
      <Text style={styles.label}>Filter kategori</Text>
      <View style={styles.chips}>
        <FilterChip
          label="Semua"
          selected={!categoryFilter}
          onPress={() => setCategoryFilter('')}
          styles={styles}
        />
        {categories.map((category) => (
          <FilterChip
            key={category.id}
            label={category.nama_kategori}
            selected={categoryFilter === category.id}
            onPress={() =>
              setCategoryFilter(
                categoryFilter === category.id ? '' : category.id,
              )
            }
            styles={styles}
          />
        ))}
      </View>
    </View>
  );

  if (status === 'loading') {
    return (
      <View style={styles.content}>
        {filters}
        <SkeletonCard />
        <SkeletonCard />
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={styles.content}>
        {filters}
        <StateMessage
          tone="danger"
          title="Gagal memuat aspirasi"
          message={error}
          actionTitle="Coba Lagi"
          onAction={() =>
            load({
              status: statusFilter || undefined,
              kategoriId: categoryFilter || undefined,
            })
          }
        />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ListHeaderComponent={filters}
      ListEmptyComponent={
        <StateMessage
          icon="inbox"
          title="Tidak ada aspirasi"
          message="Belum ada data yang cocok dengan filter ini."
        />
      }
      refreshing={refreshing}
      onRefresh={refresh}
    />
  );
}

function FilterChip({ label, selected, onPress, styles }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected ? styles.chipSelected : null]}
    >
      <Text style={[styles.chipText, selected ? styles.chipTextSelected : null]}>
        {label}
      </Text>
    </Pressable>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: {
      flexGrow: 1,
      padding: SPACING.lg,
      paddingBottom: SPACING.xxl,
      gap: SPACING.md,
    },
    filters: { gap: SPACING.sm, marginBottom: SPACING.sm },
    heading: { ...TYPOGRAPHY.title, color: colors.dark },
    label: { ...TYPOGRAPHY.label, color: colors.dark },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
    chip: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      borderRadius: 999,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
    },
    chipSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.primaryLight,
    },
    chipText: { ...TYPOGRAPHY.caption, color: colors.text },
    chipTextSelected: { color: colors.primary, fontWeight: '700' },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    caption: { ...TYPOGRAPHY.caption, color: colors.muted },
  });
