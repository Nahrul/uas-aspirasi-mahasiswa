import { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import AppBadge from '../components/AppBadge';
import AppButton from '../components/AppButton';
import AppCard from '../components/AppCard';
import ErrorBanner from '../components/ErrorBanner';
import SkeletonCard from '../components/SkeletonCard';
import StateMessage from '../components/StateMessage';
import { useAspirasi } from '../contexts/AspirasiContext';
import { useTheme } from '../contexts/ThemeContext';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { formatTanggal, statusLabel, statusVariant } from '../utils/aspirasi';

export default function AspirasiListScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { items, status, error, refreshing, refresh, load } = useAspirasi();

  const openDetail = useCallback(
    (item) => navigation.navigate('DetailAspirasi', { aspirasiId: item.id }),
    [navigation],
  );

  const openCreate = useCallback(
    () => navigation.navigate('TambahAspirasi'),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }) => (
      <AppCard
        title={item.judul}
        subtitle={item.kategori?.nama_kategori || 'Tanpa kategori'}
        icon="comment-dots"
        onPress={() => openDetail(item)}
      >
        <View style={styles.row}>
          <AppBadge
            label={statusLabel(item.status)}
            variant={statusVariant(item.status)}
          />
          <Text style={styles.date}>{formatTanggal(item.created_at)}</Text>
        </View>
      </AppCard>
    ),
    [openDetail, styles],
  );

  if (status === 'loading') {
    return (
      <View style={[styles.screen, styles.content]}>
        <SkeletonCard />
        <SkeletonCard />
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={[styles.screen, styles.content]}>
        <StateMessage
          tone="danger"
          icon="wifi"
          title="Gagal memuat aspirasi"
          message={error}
          actionTitle="Coba Lagi"
          actionIcon="rotate-right"
          onAction={() => load()}
        />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={items}
      keyExtractor={(item) => String(item.id)}
      renderItem={renderItem}
      refreshing={refreshing}
      onRefresh={refresh}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.heading}>Aspirasi Saya</Text>
          <Text style={styles.muted}>
            Pantau status dan tanggapan untuk aspirasi Anda. Tarik ke bawah untuk memuat ulang.
          </Text>
          <AppButton
            title="Buat Aspirasi"
            icon="plus"
            fullWidth
            onPress={openCreate}
          />
          <AppButton
            title="Profil dan keluar"
            icon="user"
            variant="outline"
            fullWidth
            onPress={() => navigation.navigate('Akun')}
          />
          <ErrorBanner message={error} />
        </View>
      }
      ListEmptyComponent={
        <StateMessage
          icon="comment-slash"
          title="Belum ada aspirasi"
          message="Aspirasi yang Anda kirim akan tampil di sini."
          actionTitle="Buat Aspirasi"
          actionIcon="plus"
          onAction={openCreate}
        />
      }
    />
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
    header: { gap: SPACING.sm, marginBottom: SPACING.sm },
    heading: { ...TYPOGRAPHY.title, color: colors.dark },
    muted: { ...TYPOGRAPHY.body, color: colors.muted },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: SPACING.sm,
    },
    date: { ...TYPOGRAPHY.caption, color: colors.muted },
  });