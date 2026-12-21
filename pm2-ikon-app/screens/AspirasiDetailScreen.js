import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppBadge from '../components/AppBadge';
import AppButton from '../components/AppButton';
import AppCard from '../components/AppCard';
import StateMessage from '../components/StateMessage';
import { useAspirasi } from '../contexts/AspirasiContext';
import { useTheme } from '../contexts/ThemeContext';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { formatTanggal, statusVariant } from '../utils/aspirasi';

export default function AspirasiDetailScreen({ navigation, route }) {
  const { aspirasiId } = route.params;
  const { getDetail, getResponses, remove } = useAspirasi();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [item, setItem] = useState(null);
  const [responses, setResponses] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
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
    }
  }, [aspirasiId, getDetail, getResponses]);

  useEffect(() => {
    load();
  }, [load]);

  const hapus = () => {
    Alert.alert(
      'Hapus aspirasi?',
      'Aspirasi yang dihapus tidak dapat dipulihkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await remove(aspirasiId);
              navigation.goBack();
            } catch (deleteError) {
              Alert.alert(
                'Gagal menghapus',
                deleteError.message || 'Silakan coba lagi.',
              );
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.body}>Memuat detail aspirasi...</Text>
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
          onAction={load}
        />
      </View>
    );
  }

  const canEdit = item.status === 'BARU';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <AppCard title={item.judul} subtitle={item.kategori?.nama_kategori}>
        <View style={styles.row}>
          <AppBadge
            label={item.status}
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
            <View key={response.id} style={styles.response}>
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
            onPress={() =>
              navigation.navigate('EditAspirasi', { aspirasi: item })
            }
          />
          <AppButton
            title="Hapus"
            icon="trash"
            variant="danger"
            style={styles.flex}
            onPress={hapus}
          />
        </View>
      ) : null}
    </ScrollView>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { padding: SPACING.lg, gap: SPACING.lg },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
      padding: SPACING.lg,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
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
