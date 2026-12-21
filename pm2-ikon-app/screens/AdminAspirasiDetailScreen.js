import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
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

export default function AdminAspirasiDetailScreen({ route }) {
  const { aspirasiId } = route.params;
  const { getDetail, getResponses, respond, changeStatus, load } = useAspirasi();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [item, setItem] = useState(null);
  const [responses, setResponses] = useState([]);
  const [reply, setReply] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingReply, setSavingReply] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  const fetchDetail = useCallback(async () => {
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
      await respond(aspirasiId, reply);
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
        alasanPenolakan: rejectionReason,
      });
      await fetchDetail();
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
        <Text style={styles.body}>Memuat detail aspirasi...</Text>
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
          onAction={fetchDetail}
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
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <AppCard title={item.judul} subtitle={item.kategori?.nama_kategori}>
        <View style={styles.row}>
          <AppBadge label={item.status} variant={statusVariant(item.status)} />
          <Text style={styles.caption}>{formatTanggal(item.created_at)}</Text>
        </View>
        <Text style={styles.label}>Dari</Text>
        <Text style={styles.body}>
          {item.mahasiswa?.nama_lengkap || 'Mahasiswa'} ({item.mahasiswa?.nim || '-'})
        </Text>
        <Text style={styles.body}>{item.isi}</Text>
      </AppCard>

      <AppCard title="Tanggapan" icon="comments">
        {responses.length ? (
          responses.map((response) => (
            <View key={response.id} style={styles.response}>
              <Text style={styles.label}>
                {response.admin?.nama_lengkap || 'Admin'} ·{' '}
                {formatTanggal(response.created_at)}
              </Text>
              <Text style={styles.body}>{response.isi_tanggapan}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.body}>Belum ada tanggapan.</Text>
        )}
        <AppInput
          label="Tulis tanggapan"
          value={reply}
          onChangeText={setReply}
          maxLength={2000}
          placeholder="Isi tanggapan untuk mahasiswa"
        />
        <AppButton
          title="Kirim Tanggapan"
          icon="paper-plane"
          loading={savingReply}
          onPress={kirimTanggapan}
        />
      </AppCard>

      {nextStatuses.length ? (
        <AppCard title="Perbarui Status" icon="arrows-rotate">
          {nextStatuses.includes('DITOLAK') ? (
            <AppInput
              label="Alasan penolakan"
              value={rejectionReason}
              onChangeText={setRejectionReason}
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
        <Text style={styles.caption}>Status ini sudah final.</Text>
      )}

      <ErrorBanner message={error} />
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
      justifyContent: 'space-between',
      alignItems: 'center',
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
    actions: { flexDirection: 'row', gap: SPACING.sm },
    flex: { flex: 1 },
  });
