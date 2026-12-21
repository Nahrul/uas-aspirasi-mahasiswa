import { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import FaSolid from '@react-native-vector-icons/fontawesome-free-solid';
import { useAspirasi } from '../contexts/AspirasiContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatTanggal, statusVariant } from '../utils/aspirasi';

const makePalette = (isDark) => ({
  background: isDark ? '#151615' : '#F7F8F6',
  surface: isDark ? '#232423' : '#ECEEEA',
  primary: isDark ? '#E0ECDC' : '#4B5548',
  accent: isDark ? '#A4AD9E' : '#A3AE9C',
  text: isDark ? '#ECEFEB' : '#1D221C',
  muted: isDark ? '#A4AD9E' : '#596255',
  onPrimary: isDark ? '#151615' : '#FFFFFF',
  success: isDark ? '#4ADE80' : '#16A34A',
  warning: isDark ? '#FBBF24' : '#D97706',
  error: isDark ? '#F87171' : '#DC2626',
  info: isDark ? '#60A5FA' : '#2563EB',
  errorSurface: isDark ? '#352322' : '#FCEBE9',
});

const statusColor = (variant, palette) => {
  if (variant === 'success') return palette.success;
  if (variant === 'warning') return palette.warning;
  if (variant === 'danger') return palette.error;
  if (variant === 'info') return palette.info;
  return palette.info;
};

const categoryIcon = (name = '') => {
  const category = name.toLowerCase();
  if (category.includes('akadem')) return 'graduation-cap';
  if (category.includes('fasilitas')) return 'building';
  if (category.includes('kegiatan')) return 'calendar-days';
  if (category.includes('pelayanan')) return 'headset';
  return 'tag';
};

export default function AspirasiListScreen({ navigation }) {
  const { isDark } = useTheme();
  const palette = useMemo(() => makePalette(isDark), [isDark]);
  const styles = useMemo(() => makeStyles(palette), [palette]);
  const { items, status, error, refreshing, refresh, load } = useAspirasi();

  const openDetail = useCallback(
    (item) => navigation.navigate('DetailAspirasi', { aspirasiId: item.id }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }) => {
      const tone = statusColor(statusVariant(item.status), palette);
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.judul}, ${item.status}`}
          onPress={() => openDetail(item)}
          style={({ pressed }) => [
            styles.itemCard,
            pressed && styles.itemCardPressed,
          ]}
        >
          <View style={styles.itemHeading}>
            <View style={styles.categoryIcon}>
              <FaSolid
                name={categoryIcon(item.kategori?.nama_kategori)}
                size={17}
                color={palette.primary}
              />
            </View>
            <View style={styles.itemTitleContainer}>
              <Text style={styles.itemTitle} numberOfLines={2}>
                {item.judul}
              </Text>
              <Text style={styles.itemCategory} numberOfLines={1}>
                {item.kategori?.nama_kategori || 'Kategori'}
              </Text>
            </View>
            <FaSolid
              name="chevron-right"
              size={14}
              color={palette.muted}
            />
          </View>
          <View style={styles.itemFooter}>
            <View
              style={[
                styles.statusBadge,
                { borderColor: tone, backgroundColor: palette.surface },
              ]}
            >
              <View style={[styles.statusDot, { backgroundColor: tone }]} />
              <Text style={styles.statusText}>
                {item.status}
              </Text>
            </View>
            <Text style={styles.date}>{formatTanggal(item.created_at)}</Text>
          </View>
        </Pressable>
      );
    },
    [openDetail, palette, styles],
  );

  if (status === 'loading') {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color={palette.primary} />
        <Text style={styles.stateMessage}>Memuat aspirasi...</Text>
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={styles.centerState}>
        <View style={styles.stateIcon}>
          <FaSolid
            name="wifi"
            size={24}
            color={palette.error}
          />
        </View>
        <Text style={styles.stateTitle}>Gagal memuat aspirasi</Text>
        <Text style={styles.stateMessage}>{error}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => load()}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <FaSolid
            name="rotate-right"
            size={16}
            color={palette.onPrimary}
          />
          <Text style={styles.primaryButtonText}>Coba lagi</Text>
        </Pressable>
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
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          tintColor={palette.primary}
          colors={[palette.primary]}
        />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.heading}>Aspirasi Saya</Text>
          <Text style={styles.description}>
            Pantau status dan tanggapan untuk aspirasi Anda.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('TambahAspirasi')}
            style={({ pressed }) => [
              styles.primaryButton,
              styles.createButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <FaSolid name="plus" size={16} color={palette.onPrimary} />
            <Text style={styles.primaryButtonText}>Buat Aspirasi</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Akun')}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <FaSolid name="user" size={16} color={palette.text} />
            <Text style={styles.secondaryButtonText}>Profil dan keluar</Text>
          </Pressable>
          {error ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
          {items.length ? (
            <Text style={styles.listCount}>
              {items.length} aspirasi
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <View style={styles.stateIcon}>
            <FaSolid
              name="comment-slash"
              size={24}
              color={palette.primary}
            />
          </View>
          <Text style={styles.stateTitle}>Belum ada aspirasi</Text>
          <Text style={styles.stateMessage}>
            Aspirasi yang Anda kirim akan tampil di sini.
          </Text>
        </View>
      }
    />
  );
}

const makeStyles = (palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: palette.background },
    content: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 28,
      gap: 12,
    },
    header: { gap: 12, marginBottom: 4 },
    heading: {
      color: palette.text,
      fontSize: 25,
      lineHeight: 32,
      fontWeight: '700',
    },
    description: { color: palette.muted, fontSize: 15, lineHeight: 22 },
    primaryButton: {
      minHeight: 50,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      paddingHorizontal: 16,
      borderRadius: 10,
      backgroundColor: palette.primary,
    },
    createButton: { marginTop: 4 },
    primaryButtonText: {
      color: palette.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    secondaryButton: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: palette.accent,
      borderRadius: 10,
      backgroundColor: palette.surface,
    },
    secondaryButtonText: {
      color: palette.text,
      fontSize: 15,
      fontWeight: '600',
    },
    itemCard: {
      padding: 14,
      borderWidth: 1,
      borderColor: palette.accent,
      borderRadius: 12,
      backgroundColor: palette.surface,
      gap: 14,
    },
    itemCardPressed: { opacity: 0.82 },
    itemHeading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    categoryIcon: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      backgroundColor: palette.background,
    },
    itemTitleContainer: { flex: 1, gap: 3 },
    itemTitle: {
      color: palette.text,
      fontSize: 16,
      lineHeight: 21,
      fontWeight: '700',
    },
    itemCategory: { color: palette.muted, fontSize: 13, lineHeight: 18 },
    itemFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      paddingTop: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.accent,
    },
    statusBadge: {
      minHeight: 30,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      paddingHorizontal: 10,
      borderWidth: 1,
      borderRadius: 999,
    },
    statusDot: { width: 7, height: 7, borderRadius: 4 },
    statusText: {
      color: palette.text,
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '700',
    },
    date: { color: palette.muted, fontSize: 12, lineHeight: 16 },
    listCount: {
      marginTop: 4,
      color: palette.muted,
      fontSize: 13,
      fontWeight: '600',
    },
    centerState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      padding: 28,
      backgroundColor: palette.background,
    },
    emptyState: {
      flex: 1,
      minHeight: 200,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      padding: 24,
    },
    stateIcon: {
      width: 56,
      height: 56,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
      borderRadius: 28,
      backgroundColor: palette.surface,
    },
    stateTitle: {
      color: palette.text,
      fontSize: 18,
      lineHeight: 24,
      fontWeight: '700',
      textAlign: 'center',
    },
    stateMessage: {
      color: palette.muted,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
    },
    errorBanner: {
      padding: 12,
      borderRadius: 10,
      backgroundColor: palette.errorSurface,
    },
    errorText: { color: palette.error, fontSize: 14, lineHeight: 20 },
    buttonPressed: { opacity: 0.82 },
  });
