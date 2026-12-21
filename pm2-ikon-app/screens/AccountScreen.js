import { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import AppBadge from '../components/AppBadge';
import AppButton from '../components/AppButton';
import AppCard from '../components/AppCard';
import { useSession } from '../contexts/SessionContext';
import { useTheme } from '../contexts/ThemeContext';
import { SPACING, TYPOGRAPHY } from '../constants/theme';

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
    info: '#60A5FA',
  },
};

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AccountScreen() {
  const { user, logout } = useSession();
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
  const [loading, setLoading] = useState(false);

  const isAdmin = user?.role === 'admin';

  const konfirmasiKeluar = () => {
    if (loading) return;
    Alert.alert('Keluar dari akun?', 'Anda perlu masuk kembali untuk mengakses aplikasi.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => {
          setLoading(true);
          try {
            await logout();
          } catch (error) {
            Alert.alert('Gagal keluar', error.message || 'Silakan coba lagi.');
            setLoading(false);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
        </View>
        <View style={styles.heroInfo}>
          <Text style={styles.heroName} numberOfLines={1}>
            {user?.name || 'Pengguna'}
          </Text>
          <Text style={styles.heroEmail} numberOfLines={1}>
            {user?.email || '-'}
          </Text>
          <View style={styles.badgeWrap}>
            <AppBadge
              label={isAdmin ? 'Admin' : 'Mahasiswa'}
              variant={isAdmin ? 'warning' : 'primary'}
            />
          </View>
        </View>
      </View>

      <AppCard title="Profil Akun" icon="user">
        <ProfileRow label="Nama" value={user?.name || '-'} styles={styles} />
        {!isAdmin ? (
          <ProfileRow label="NIM" value={user?.npm || '-'} styles={styles} />
        ) : null}
        <ProfileRow label="Email" value={user?.email || '-'} styles={styles} />
        <ProfileRow
          label="Peran"
          value={isAdmin ? 'Admin' : 'Mahasiswa'}
          styles={styles}
        />
      </AppCard>

      <View style={styles.footer}>
        <AppButton
          title="Keluar"
          icon="right-from-bracket"
          variant="danger"
          fullWidth
          loading={loading}
          disabled={loading}
          onPress={konfirmasiKeluar}
        />
      </View>
    </ScrollView>
  );
}

function ProfileRow({ label, value, styles }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} selectable>
        {value}
      </Text>
    </View>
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
    heroCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.md,
      backgroundColor: palette.surface,
      borderRadius: 16,
      padding: SPACING.lg,
      borderWidth: 1,
      borderColor: palette.border,
    },
    avatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: palette.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      ...TYPOGRAPHY.title,
      color: palette.background,
      fontSize: 20,
      fontWeight: '700',
    },
    heroInfo: {
      flex: 1,
      gap: 2,
    },
    heroName: {
      ...TYPOGRAPHY.subtitle,
      color: palette.text,
      fontWeight: '700',
    },
    heroEmail: {
      ...TYPOGRAPHY.caption,
      color: palette.muted,
    },
    badgeWrap: {
      marginTop: SPACING.xs,
      alignSelf: 'flex-start',
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: SPACING.md,
      borderTopWidth: 1,
      borderTopColor: palette.border,
      paddingTop: SPACING.md,
    },
    label: {
      ...TYPOGRAPHY.label,
      color: palette.muted,
    },
    value: {
      ...TYPOGRAPHY.body,
      color: palette.text,
      flexShrink: 1,
      textAlign: 'right',
    },
    footer: {
      marginTop: SPACING.xs,
    },
  });