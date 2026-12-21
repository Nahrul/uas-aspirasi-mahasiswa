import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import AppBadge from '../components/AppBadge';
import AppButton from '../components/AppButton';
import AppCard from '../components/AppCard';
import AppInput from '../components/AppInput';
import ErrorBanner from '../components/ErrorBanner';
import StateMessage from '../components/StateMessage';
import { useAspirasi } from '../contexts/AspirasiContext';
import { useTheme } from '../contexts/ThemeContext';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { formatTanggal, statusVariant } from '../utils/aspirasi';

const PALETTE = {
  light: {
    background: '#F7F8F6',
    surface: '#ECEEEA',
    primary: '#4B5548',
    accent: '#A3AE9C',
    text: '#1D221C',
    muted: '#5D665B',
    border: '#D6DBD3',
    success: '#16A34A',
    warning: '#D97706',
    error: '#DC2626',
    errorSoft: '#FEE2E2',
    info: '#2563EB',
  },
  dark: {
    background: '#151615',
    surface: '#232423',
    primary: '#E0ECDC',
    accent: '#A4AD9E',
    text: '#ECEFEB',
    muted: '#A4AD9E',
    border: '#343734',
    success: '#4ADE80',
    warning: '#FBBF24',
    error: '#F87171',
    errorSoft: '#3B1D1D',
    info: '#60A5FA',
  },
};

export default function AdminAspirasiDetailScreen({ route }) {
  const { aspirasiId } = route.params;
  const { getDetail, getResponses, respond, changeStatus, load } = useAspirasi();
  const theme = useTheme();
  const systemScheme = useColorScheme();
  const isDark =
    typeof theme?.isDark === 'boolean'
      ? theme.isDark
      : theme?.mode
        ? theme.mode === 'dark'
        : systemScheme === 'dark';

  const palette = isDark ? PALETTE.dark : PALETTE.light;
  const styles = useMemo(() => makeStyles(palette), [palette]);

  const [item, setItem] = useState(null);
  const [responses, setResponses] = useState([]);
  const [reply, setReply] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingReply, setSavingReply] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  const fetchDetail = useCallback(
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

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const kirimTanggapan = async () => {
    if (!reply.trim()) {
      setError('Isi tanggapan wajib diisi.');
      return;
    }
    setSavingReply(true);
    setError('');
    try {
      await respond(aspirasiId, reply.trim());
      setReply('');
      setResponses(await getResponses(aspirasiId));
    } catch (responseError) {
      setError(responseError.message || 'Gagal menyimpan tanggapan.');
    } finally {
      setSavingReply(false);
    }
  };

  const setStatus = async (nextStatus) => {
    if (nextStatus === 'DITOLAK' && !rejectionReason.trim()) {
      setError('Alasan penolakan wajib diisi.');
      return;
    }
    setSavingStatus(true);
    setError('');
    try {
      await changeStatus({
        id: aspirasiId,
        status: nextStatus,
        alasanPenolakan: rejectionReason.trim(),
      });
      setRejectionReason('');
      await fetchDetail({ silent: true });
      await load();
    } catch (statusError) {
      setError(statusError.message || 'Gagal mengubah status.');
    } finally {
      setSavingStatus(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={palette.primary} />
        <Text style={styles.bodyMuted}>Memuat detail aspirasi...</Text>
      </View>
    );
  }

  if (error && !item) {
    return (
      <View style={styles.center}>
        <StateMessage
          tone="danger"
          title="Detail tidak dapat dimuat"
          message={error}
          actionTitle="Coba Lagi"
          onAction={() => fetchDetail()}
        />
      </View>
    );
  }

  if (!item) return null;

  const nextStatuses =
    item.status === 'BARU'
      ? ['DIPROSES', 'DITOLAK']
      : item.status === 'DIPROSES'
        ? ['SELESAI', 'DITOLAK']
        : [];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => fetchDetail({ silent: true })}
          tintColor={palette.primary}
          colors={[palette.primary]}
        />
      }
    >
      <AppCard
        title={item.judul}
        subtitle={item.kategori?.nama_kategori || 'Tanpa kategori'}
      >
        <View style={styles.row}>
          <AppBadge label={item.status} variant={statusVariant(item.status)} />
          <Text style={styles.caption}>{formatTanggal(item.created_at)}</Text>
        </View>

        <View style={styles.metaBox}>
          <Text style={styles.label}>Pengirim</Text>
          <Text style={styles.body}>
            {item.mahasiswa?.nama_lengkap || 'Mahasiswa'} ({item.mahasiswa?.nim || '-'})
          </Text>
        </View>

        <Text style={styles.body}>{item.isi}</Text>

        {item.status === 'DITOLAK' && item.alasan_penolakan ? (
          <View style={styles.rejectionBox}>
            <Text style={styles.rejectionLabel}>Alasan penolakan</Text>
            <Text style={styles.body}>{item.alasan_penolakan}</Text>
          </View>
        ) : null}
      </AppCard>

      <AppCard title="Tanggapan" icon="comments">
        {responses.length ? (
          responses.map((response) => (
            <View key={String(response.id)} style={styles.response}>
              <Text style={styles.label}>
                {response.admin?.nama_lengkap || 'Admin'} ·{' '}
                {formatTanggal(response.created_at)}
              </Text>
              <Text style={styles.body}>{response.isi_tanggapan}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.bodyMuted}>Belum ada tanggapan.</Text>
        )}

        <AppInput
          label="Tulis tanggapan"
          value={reply}
          editable={!savingReply}
          onChangeText={(value) => {
            setReply(value);
            if (error) setError('');
          }}
          maxLength={2000}
          placeholder="Isi tanggapan untuk mahasiswa"
        />
        <AppButton
          title="Kirim Tanggapan"
          icon="paper-plane"
          loading={savingReply}
          disabled={savingReply}
          onPress={kirimTanggapan}
        />
      </AppCard>

      {nextStatuses.length ? (
        <AppCard title="Perbarui Status" icon="arrows-rotate">
          {nextStatuses.includes('DITOLAK') ? (
            <AppInput
              label="Alasan penolakan"
              value={rejectionReason}
              editable={!savingStatus}
              onChangeText={(value) => {
                setRejectionReason(value);
                if (error) setError('');
              }}
              maxLength={500}
              placeholder="Wajib diisi jika menolak aspirasi"
            />
          ) : null}
          <View style={styles.actions}>
            {nextStatuses.map((nextStatus) => (
              <AppButton
                key={nextStatus}
                title={nextStatus}
                variant={nextStatus === 'DITOLAK' ? 'danger' : 'primary'}
                loading={savingStatus}
                disabled={savingStatus}
                style={styles.flex}
                onPress={() => setStatus(nextStatus)}
              />
            ))}
          </View>
        </AppCard>
      ) : (
        <View style={styles.finalBox}>
          <Text style={styles.finalText}>
            Status aspirasi ini sudah final ({item.status}).
          </Text>
        </View>
      )}

      <ErrorBanner message={error} />
    </ScrollView>
  );
}

const makeStyles = (palette) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: palette.background,
    },
    content: {
      padding: SPACING.lg,
      paddingBottom: SPACING.xxl,
      gap: SPACING.lg,
    },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.background,
      padding: SPACING.lg,
      gap: SPACING.sm,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: SPACING.sm,
    },
    metaBox: {
      backgroundColor: palette.surface,
      borderRadius: 10,
      padding: SPACING.md,
      borderWidth: 1,
      borderColor: palette.border,
      gap: 2,
    },
    rejectionBox: {
      backgroundColor: palette.errorSoft,
      borderRadius: 10,
      padding: SPACING.md,
      borderWidth: 1,
      borderColor: palette.error,
      gap: SPACING.xs,
    },
    rejectionLabel: {
      ...TYPOGRAPHY.label,
      color: palette.error,
    },
    body: {
      ...TYPOGRAPHY.body,
      color: palette.text,
    },
    bodyMuted: {
      ...TYPOGRAPHY.body,
      color: palette.muted,
    },
    label: {
      ...TYPOGRAPHY.label,
      color: palette.primary,
    },
    caption: {
      ...TYPOGRAPHY.caption,
      color: palette.muted,
    },
    response: {
      borderTopWidth: 1,
      borderTopColor: palette.border,
      paddingTop: SPACING.md,
      gap: SPACING.xs,
    },
    actions: {
      flexDirection: 'row',
      gap: SPACING.sm,
    },
    finalBox: {
      backgroundColor: palette.surface,
      borderRadius: 10,
      padding: SPACING.md,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: 'center',
    },
    finalText: {
      ...TYPOGRAPHY.caption,
      color: palette.muted,
    },
    flex: {
      flex: 1,
    },
  });