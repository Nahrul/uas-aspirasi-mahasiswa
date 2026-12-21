import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import AppBadge from '../components/AppBadge';
import AppCard from '../components/AppCard';
import ErrorBanner from '../components/ErrorBanner';
import SkeletonCard from '../components/SkeletonCard';
import StateMessage from '../components/StateMessage';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAspirasi } from '../contexts/AspirasiContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatTanggal, statusVariant } from '../utils/aspirasi';

const STATUSES = [
  { value: 'BARU', label: 'Baru' },
  { value: 'DIPROSES', label: 'Diproses' },
  { value: 'SELESAI', label: 'Selesai' },
  { value: 'DITOLAK', label: 'Ditolak' },
];

export default function AdminDashboardScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { items, categories, status, error, refreshing, refresh, load } =
    useAspirasi();
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    load({});
  }, [load]);

  const filteredItems = useMemo(
    () =>
      items.filter(
        (item) =>
          (!statusFilter || item.status === statusFilter) &&
          (!categoryFilter || item.kategori_id === categoryFilter),
      ),
    [categoryFilter, items, statusFilter],
  );

  const counts = useMemo(() => {
    const byStatus = Object.fromEntries(
      STATUSES.map(({ value }) => [value, 0]),
    );
    items.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(byStatus, item.status)) {
        byStatus[item.status] += 1;
      }
    });
    return { total: items.length, byStatus };
  }, [items]);

  const openDetail = useCallback(
    (item) =>
      navigation.navigate('DetailAspirasiAdmin', { aspirasiId: item.id }),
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
        <View style={styles.itemMeta}>
          <AppBadge label={item.status} variant={statusVariant(item.status)} />
          <Text style={styles.caption}>{formatTanggal(item.created_at)}</Text>
        </View>
      </AppCard>
    ),
    [openDetail, styles],
  );

  const header = (
    <View style={styles.header}>
      <View style={styles.intro}>
        <Text style={styles.eyebrow}>PUSAT KENDALI</Text>
        <Text style={styles.heading}>Dashboard Admin</Text>
        <Text style={styles.description}>
          Pantau dan tindak lanjuti aspirasi mahasiswa.
        </Text>
      </View>

      <View style={styles.metrics}>
        <MetricCard
          label="Total aspirasi"
          value={status === 'loading' ? '—' : counts.total}
          icon="inbox"
          styles={styles}
        />
        <MetricCard
          label="Baru"
          value={status === 'loading' ? '—' : counts.byStatus.BARU}
          icon="bell"
          styles={styles}
        />
        <MetricCard
          label="Diproses"
          value={status === 'loading' ? '—' : counts.byStatus.DIPROSES}
          icon="clock"
          styles={styles}
        />
        <MetricCard
          label="Selesai"
          value={status === 'loading' ? '—' : counts.byStatus.SELESAI}
          icon="circle-check"
          styles={styles}
        />
      </View>

      <AppCard
        title="Distribusi status"
        subtitle="Ringkasan seluruh aspirasi"
        icon="chart-bar"
      >
        <View style={styles.chart}>
          {status === 'loading' ? (
            <Text style={styles.caption}>Memuat ringkasan...</Text>
          ) : counts.total ? (
            STATUSES.map(({ value, label }) => {
              const count = counts.byStatus[value];
              const percentage = Math.round((count / counts.total) * 100);
              return (
                <View key={value} style={styles.chartRow}>
                  <View style={styles.chartLabels}>
                    <Text style={styles.chartLabel}>{label}</Text>
                    <Text style={styles.chartCount}>
                      {count} <Text style={styles.chartPercent}>({percentage}%)</Text>
                    </Text>
                  </View>
                  <View
                    style={styles.chartTrack}
                    accessibilityLabel={`${label}: ${count} aspirasi, ${percentage}%`}
                  >
                    <View
                      style={[
                        styles.chartBar,
                        {
                          width: `${percentage}%`,
                          backgroundColor: statusColor(value, colors),
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })
          ) : (
            <Text style={styles.caption}>Belum ada data untuk diringkas.</Text>
          )}
        </View>
      </AppCard>

      <AppCard
        title="Akun Admin"
        subtitle="Lihat profil atau keluar dari akun."
        icon="user"
        onPress={() => navigation.navigate('Akun')}
      />

      <View style={styles.filters}>
        <Text style={styles.sectionTitle}>Daftar aspirasi</Text>
        <Text style={styles.label}>Filter status</Text>
        <View style={styles.chips}>
          <FilterChip
            label="Semua"
            selected={!statusFilter}
            onPress={() => setStatusFilter('')}
            styles={styles}
          />
          {STATUSES.map(({ value, label }) => (
            <FilterChip
              key={value}
              label={label}
              selected={statusFilter === value}
              onPress={() =>
                setStatusFilter(statusFilter === value ? '' : value)
              }
              styles={styles}
            />
          ))}
        </View>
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
        <ErrorBanner message={status === 'success' ? error : ''} />
      </View>
    </View>
  );

  if (status === 'loading') {
    return (
      <View style={styles.content}>
        {header}
        <SkeletonCard />
        <SkeletonCard />
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={styles.content}>
        {header}
        <StateMessage
          tone="danger"
          title="Gagal memuat aspirasi"
          message={error}
          actionTitle="Coba Lagi"
          onAction={() => load({})}
        />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={filteredItems}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ListHeaderComponent={header}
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

function MetricCard({ label, value, icon, styles }) {
  return (
    <AppCard title={label} icon={icon} style={styles.metricCard}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricCaption}>aspirasi</Text>
    </AppCard>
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

function statusColor(status, colors) {
  if (status === 'SELESAI') return colors.success;
  if (status === 'DITOLAK') return colors.danger;
  if (status === 'DIPROSES') return colors.warning;
  return colors.primary;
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
    header: { gap: SPACING.lg, marginBottom: SPACING.sm },
    intro: { gap: SPACING.xs },
    eyebrow: {
      ...TYPOGRAPHY.caption,
      color: colors.primary,
      fontWeight: '700',
      letterSpacing: 1.2,
    },
    heading: { ...TYPOGRAPHY.title, color: colors.dark },
    description: { ...TYPOGRAPHY.body, color: colors.muted },
    metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
    metricCard: { flexBasis: '47%', flexGrow: 1 },
    metricValue: {
      color: colors.dark,
      fontSize: 28,
      lineHeight: 34,
      fontWeight: '700',
    },
    metricCaption: { ...TYPOGRAPHY.caption, color: colors.muted },
    chart: { gap: SPACING.md },
    chartRow: { gap: SPACING.xs },
    chartLabels: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    chartLabel: { ...TYPOGRAPHY.label, color: colors.dark },
    chartCount: { ...TYPOGRAPHY.label, color: colors.dark },
    chartPercent: { ...TYPOGRAPHY.caption, color: colors.muted },
    chartTrack: {
      height: 8,
      overflow: 'hidden',
      borderRadius: 999,
      backgroundColor: colors.border,
    },
    chartBar: { height: '100%', borderRadius: 999 },
    filters: { gap: SPACING.sm },
    sectionTitle: { ...TYPOGRAPHY.heading, color: colors.dark },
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
    itemMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    caption: { ...TYPOGRAPHY.caption, color: colors.muted },
  });
