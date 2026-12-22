// screens/ProfileScreen.js
// Container component: menyusun halaman profil dari komponen UI kit
// dan menangani aksi tombol. Pertemuan 10: data profil dibaca dari
// ProfileContext dan perpindahan layar memakai navigation.

import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import FaBrands from '@react-native-vector-icons/fontawesome-free-brands';
import ProfileCard from '../components/ProfileCard';
import MenuItem from '../components/MenuItem';
import AppButton from '../components/AppButton';
import AppCard from '../components/AppCard';
import StateMessage from '../components/StateMessage';
import ErrorBanner from '../components/ErrorBanner';
import SettingSwitch from '../components/SettingSwitch';
import { RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { formatJam } from '../utils/format';
import { useSession } from '../contexts/SessionContext';
import { useProfileData } from '../contexts/ProfileContext';

const MENU = [
  { icon: 'bullhorn', label: 'Pengumuman', key: 'pengumuman' },
  { icon: 'palette', label: 'Katalog UI Kit', key: 'uikit' },
  { icon: 'bell', label: 'Notifikasi', key: 'notif', badge: '3' },
  { icon: 'lock', label: 'Keamanan Akun', key: 'keamanan' },
  { icon: 'circle-question', label: 'Bantuan', key: 'bantuan' },
];
 
const SOSMED = ['github', 'instagram', 'whatsapp', 'linkedin'];
 
// navigation: prop otomatis dari React Navigation untuk setiap layar
export default function ProfileScreen({ navigation }) {
  // Data global dari Context: tidak perlu dikirim lewat props
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, logout } = useSession();
  const { profile, status, error, refreshing, reload, refresh } =
    useProfileData();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [loggingOut, setLoggingOut] = useState(false);
  const namaDepan = profile.name?.trim().split(/\s+/)[0] || 'Mahasiswa';
 
  const segera = (fitur) => {
    Alert.alert(fitur, 'Fitur ini akan dibuat pada pertemuan berikutnya.');
  };
 
  const bukaMenu = (item) => {
    if (item.key === 'uikit') {
      navigation.navigate('Katalog');
    } else if (item.key === 'pengumuman') {
      navigation.navigate('PengumumanTab');
    } else {
      segera(item.label);
    }
  };

  // Keluar sungguhan melalui SessionContext. Setelah sesi dihapus,
  // App.js otomatis menampilkan LoginScreen.
  const keluar = async () => {
    setLoggingOut(true);
    await logout();
  };

 
  if (status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.muted}>Memuat profil...</Text>
      </View>
    );
  }
 
  if (status === 'error') {
    return (
      <View style={styles.center}>
        <StateMessage
          tone="danger"
          icon="wifi"
          title="Gagal memuat profil"
          message={error}
          actionTitle="Coba Lagi"
          actionIcon="rotate-right"
          onAction={reload}
        />
      </View>
    );
  }
 
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    >
      <View style={styles.headerBlock}>
        <View style={styles.titleAccent} />
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>PROFIL MAHASISWA</Text>
          <Text style={styles.screenTitle}>Halo, {namaDepan}!</Text>
          <Text style={styles.headerDescription}>
            Informasi akun dan pengaturanmu ada di sini.
          </Text>
        </View>
      </View>

      <View style={styles.sessionRow}>
        <View style={styles.sessionDot} />
        <Text style={styles.sessionInfo}>
          Sesi dimulai pukul {formatJam(new Date(user.loginAt))}
        </Text>
      </View>

      {/* Refresh gagal: data lama tetap tampil dengan peringatan */}
      <ErrorBanner message={error} />
 
      <ProfileCard
        name={profile.name}
        npm={profile.npm}
        prodi={profile.prodi}
        email={profile.email}
        phone={profile.phone}
        status={profile.status}
      />
 
      <View style={styles.actionRow}>
        <AppButton
          title="Edit Profil"
          icon="pen-to-square"
          style={styles.actionButton}
          onPress={() => navigation.navigate('EditProfil')}
        />
        <AppButton
          title="Bagikan"
          icon="share-nodes"
          variant="outline"
          style={styles.actionButton}
          onPress={() => segera('Bagikan')}
        />
      </View>
      <Text style={styles.section}>Tampilan</Text>
      <SettingSwitch
        icon="moon"
        label="Mode Gelap"
        description="Tema berlaku di semua layar"
        value={isDark}
        onValueChange={toggleTheme}
      />
 
      <Text style={styles.section}>Pengaturan Akun</Text>
      <AppCard padded={false}>
        {MENU.map((item, index) => (
          <MenuItem
            key={item.key}
            icon={item.icon}
            label={item.label}
            badge={item.badge}
            isLast={index === MENU.length - 1}
            onPress={() => bukaMenu(item)}
          />
        ))}
      </AppCard>
 
      <Text style={styles.section}>Media Sosial</Text>
      <AppCard style={styles.sosmedRow}>
        {SOSMED.map((name) => (
          <FaBrands
            key={name}
            name={name}
            size={SIZES.iconLg}
            color={colors.dark}
          />
        ))}
      </AppCard>
 
      <AppButton
        title={loggingOut ? 'Memproses...' : 'Keluar'}
        icon="right-from-bracket"
        variant="danger"
        size="lg"
        fullWidth
        loading={loggingOut}
        onPress={keluar}
      />
    </ScrollView>
  );
}
 
const makeStyles = (colors) =>
  StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
    gap: SPACING.lg,
  },
  headerBlock: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: SPACING.md,
  },
  titleAccent: {
    width: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: colors.primary,
  },
  headerText: {
    flex: 1,
    gap: SPACING.xs,
  },
  eyebrow: {
    ...TYPOGRAPHY.caption,
    color: colors.primary,
    fontWeight: '700',
    letterSpacing: 1,
  },
  screenTitle: {
    ...TYPOGRAPHY.title,
    color: colors.dark,
  },
  headerDescription: {
    ...TYPOGRAPHY.body,
    color: colors.muted,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.pill,
    backgroundColor: colors.primaryLight,
  },
  sessionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: SPACING.md,
    padding: SPACING.xl,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  actionButton: {
    flex: 1,
  },
  section: {
    ...TYPOGRAPHY.label,
    color: colors.muted,
  },
  sosmedRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  muted: {
    ...TYPOGRAPHY.body,
    color: colors.muted,
    textAlign: 'center',
  },
  sessionInfo: {
    ...TYPOGRAPHY.caption,
    color: colors.dark,
  },
  });
