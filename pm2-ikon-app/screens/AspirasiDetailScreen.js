import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AppBadge from '../components/AppBadge';
import AppButton from '../components/AppButton';
import AppCard from '../components/AppCard';
import StateMessage from '../components/StateMessage';
import { useAspirasi } from '../contexts/AspirasiContext';
import { useTheme } from '../contexts/ThemeContext';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import {
  canEditOrDelete,
  formatTanggal,
  statusLabel,
  statusVariant,
} from '../utils/aspirasi';

export default function AspirasiDetailScreen({ navigation, route }) {
  const { aspirasiId } = route.params;
  const { getDetail, getResponses, remove } = useAspirasi();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [item, setItem] = useState(null);
  const [responses, setResponses] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      try {
        const [detail, replies] = await Promise.all([
          getDetail(aspirasiId),
          getResponses(aspirasiId),
        ]);
        setItem(detail);
        setResponses(replies);
      } catch (loadError) {
        setError(loadError.message || 'Gagal memuat detail aspirasi.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [aspirasiId, getDetail, getResponses],
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const hapus = () => {
    if (deleting) return;
    Alert.alert(
      'Hapus aspirasi?',
      'Aspirasi yang dihapus tidak dapat dipulihkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await remove(aspirasiId);
              navigation.goBack();
            } catch (deleteError) {
              Alert.alert(
                'Gagal menghapus',
                deleteError.message ||
                  'Aspirasi tidak dapat dihapus. Pastikan status masih Baru.',
              );
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.body, styles.loadingText]}>
          Memuat detail aspirasi...
        </Text>
      </View>
    );
  }

  if (error || !item) {
    return (
      <View style={styles.center}>
        <StateMessage
          tone="danger"
          title="Detail tidak dapat dimuat"
          message={error}
          actionTitle="Coba Lagi"
          onAction={() => load()}
        />
      </View>
    );
  }

  const canEdit = canEditOrDelete(item.status);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => load({ silent: true })}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    >
      <AppCard
        title={item.judul}
        subtitle={item.kategori?.nama_kategori || 'Tanpa kategori'}
      >
        <View style={styles.row}>
          <AppBadge
            label={statusLabel(item.status)}
            variant={statusVariant(item.status)}
          />
          <Text style={styles.caption}>{formatTanggal(item.created_at)}</Text>
        </View>
        <Text style={styles.body}>{item.isi}</Text>
        {item.status === 'DITOLAK' && item.alasan_penolakan ? (
          <View style={styles.rejection}>
            <Text style={styles.label}>Alasan penolakan</Text>
            <Text style={styles.body}>{item.alasan_penolakan}</Text>
          </View>
        ) : null}
      </AppCard>

      <AppCard title="Riwayat Tanggapan" icon="comments">
        {responses.length ? (
          responses.map((response) => (
            <View key={String(response.id)} style={styles.response}>
              <Text style={styles.label}>
                {response.admin?.nama_lengkap || 'Admin'}
              </Text>
              <Text style={styles.body}>{response.isi_tanggapan}</Text>
              <Text style={styles.caption}>
                {formatTanggal(response.created_at)}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.body}>Belum ada tanggapan dari admin.</Text>
        )}
      </AppCard>

      {canEdit ? (
        <View style={styles.actions}>
          <AppButton
            title="Ubah"
            icon="pen"
            variant="outline"
            style={styles.flex}
            disabled={deleting}
            onPress={() =>
              navigation.navigate('EditAspirasi', { aspirasi: item })
            }
          />
          <AppButton
            title="Hapus"
            icon="trash"
            variant="danger"
            style={styles.flex}
            loading={deleting}
            disabled={deleting}
            onPress={hapus}
          />
        </View>
      ) : (
        <Text style={styles.caption}>
          Aspirasi dengan status {statusLabel(item.status)} tidak dapat diubah
          atau dihapus.
        </Text>
      )}
    </ScrollView>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { padding: SPACING.lg, paddingBottom: SPACING.xxl, gap: SPACING.lg },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
      padding: SPACING.lg,
      gap: SPACING.sm,
    },
    loadingText: { marginTop: SPACING.xs },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: SPACING.sm,
    },
    body: { ...TYPOGRAPHY.body, color: colors.text },
    label: { ...TYPOGRAPHY.label, color: colors.dark },
    caption: { ...TYPOGRAPHY.caption, color: colors.muted },
    response: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: SPACING.md,
      gap: SPACING.xs,
    },
    rejection: {
      backgroundColor: colors.dangerLight,
      borderRadius: 10,
      padding: SPACING.md,
      gap: SPACING.xs,
    },
    actions: { flexDirection: 'row', gap: SPACING.md },
    flex: { flex: 1 },
  });