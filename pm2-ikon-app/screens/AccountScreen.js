import { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import AppButton from '../components/AppButton';
import AppCard from '../components/AppCard';
import { useSession } from '../contexts/SessionContext';
import { useTheme } from '../contexts/ThemeContext';
import { SPACING, TYPOGRAPHY } from '../constants/theme';

export default function AccountScreen() {
  const { user, logout } = useSession();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [loading, setLoading] = useState(false);

  const keluar = async () => {
    setLoading(true);
    try {
      await logout();
    } catch (error) {
      Alert.alert('Gagal keluar', error.message || 'Silakan coba lagi.');
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <AppCard title="Profil Akun" icon="user">
        <ProfileRow label="Nama" value={user?.name || '-'} styles={styles} />
        <ProfileRow label="NIM" value={user?.npm || '-'} styles={styles} />
        <ProfileRow label="Email" value={user?.email || '-'} styles={styles} />
        <ProfileRow
          label="Peran"
          value={user?.role === 'admin' ? 'Admin' : 'Mahasiswa'}
          styles={styles}
        />
      </AppCard>
      <AppButton
        title="Keluar"
        icon="right-from-bracket"
        variant="danger"
        fullWidth
        loading={loading}
        onPress={keluar}
      />
    </View>
  );
}

function ProfileRow({ label, value, styles }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
      padding: SPACING.lg,
      gap: SPACING.lg,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: SPACING.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: SPACING.md,
    },
    label: { ...TYPOGRAPHY.label, color: colors.muted },
    value: { ...TYPOGRAPHY.body, color: colors.dark, flexShrink: 1 },
  });
