
// screens/LoginScreen.js
// Login dan registrasi mahasiswa menggunakan Supabase Auth.

import { useMemo, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import AppButton from '../components/AppButton';
import AppInput from '../components/AppInput';
import ErrorBanner from '../components/ErrorBanner';
import IconCircle from '../components/IconCircle';
import { useSession } from '../contexts/SessionContext';
import { useTheme } from '../contexts/ThemeContext';
import { RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';

export default function LoginScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const { login, register } = useSession();

  const [isRegister, setIsRegister] = useState(false);
  const [namaLengkap, setNamaLengkap] = useState('');
  const [nim, setNim] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const submit = async () => {
    setServerError('');

    if (isRegister) {
      if (!namaLengkap.trim() || !nim.trim() || !email.trim() || !password) {
        setServerError('Semua kolom wajib diisi.');
        return;
      }

      if (nim.trim().length !== 8) {
        setServerError('NIM harus terdiri dari 8 karakter.');
        return;
      }
    } else if (!email.trim() || !password) {
      setServerError('Email dan password wajib diisi.');
      return;
    }

    if (!email.includes('@')) {
      setServerError('Masukkan alamat email yang valid.');
      return;
    }

    if (password.length < 6) {
      setServerError('Password minimal 6 karakter.');
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        const result = await register({
          namaLengkap,
          nim,
          email,
          password,
        });

        if (result.needsEmailConfirmation) {
          Alert.alert(
            'Pendaftaran berhasil',
            'Silakan periksa email untuk melakukan konfirmasi sebelum login.',
          );
          setIsRegister(false);
          setPassword('');
        } else {
          Alert.alert(
            'Pendaftaran berhasil',
            'Akun mahasiswa berhasil dibuat.',
          );
        }
      } else {
        await login(email, password);
      }
    } catch (error) {
      console.error('Autentikasi gagal:', error);

      let message = error.message || 'Terjadi kesalahan.';

      if (message.includes('Invalid login credentials')) {
        message = 'Email atau password salah.';
      } else if (message.includes('User already registered')) {
        message = 'Email sudah terdaftar. Silakan masuk.';
      } else if (message.toLowerCase().includes('duplicate key')) {
        message = 'NIM sudah digunakan oleh akun lain.';
      } else if (message.toLowerCase().includes('email not confirmed')) {
        message = 'Email belum dikonfirmasi. Periksa kotak masuk email.';
      }

      setServerError(message);
    } finally {
      setLoading(false);
    }
  };

  const gantiMode = () => {
    setIsRegister(!isRegister);
    setServerError('');
    setPassword('');
  };

  return (
    <View style={styles.screen}>
      <AppButton
        icon={isDark ? 'sun' : 'moon'}
        variant="ghost"
        size="sm"
        accessibilityLabel="Ganti tema"
        onPress={toggleTheme}
        style={styles.themeButton}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logo}>
          <View style={styles.logoHalo}>
            <IconCircle icon="graduation-cap" diameter={88} size={36} />
          </View>
        </View>

        <Text style={styles.title}>
          {isRegister ? 'Daftar Akun' : 'Masuk'}
        </Text>

        <Text style={styles.subtitle}>
          {isRegister
            ? 'Buat akun mahasiswa untuk menyampaikan aspirasi.'
            : 'Masuk ke aplikasi Aspirasi Mahasiswa.'}
        </Text>

        <ErrorBanner message={serverError} />

        {isRegister && (
          <>
            <AppInput
              label="Nama Lengkap"
              icon="user"
              placeholder="Masukkan nama lengkap"
              value={namaLengkap}
              onChangeText={setNamaLengkap}
              autoCapitalize="words"
            />

            <AppInput
              label="NIM"
              icon="id-card"
              placeholder="Contoh 624C0010"
              value={nim}
              onChangeText={(value) => setNim(value.toUpperCase())}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={8}
            />
          </>
        )}

        <AppInput
          label="Email"
          icon="envelope"
          fieldStyle={styles.authField}
          iconContainerStyle={styles.authIconContainer}
          placeholder="nama@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <AppInput
          label="Password"
          icon="lock"
          fieldStyle={styles.authField}
          iconContainerStyle={styles.authIconContainer}
          placeholder="Minimal 6 karakter"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />

        <AppButton
          title={
            loading
              ? 'Memproses...'
              : isRegister
                ? 'Daftar'
                : 'Masuk'
          }
          icon={isRegister ? 'user-plus' : 'right-to-bracket'}
          size="lg"
          fullWidth
          loading={loading}
          onPress={submit}
        />

        <AppButton
          title={
            isRegister
              ? 'Sudah punya akun? Masuk'
              : 'Belum punya akun? Daftar'
          }
          variant="ghost"
          fullWidth
          disabled={loading}
          onPress={gantiMode}
        />

        {isRegister && (
          <Text style={styles.note}>
            Akun yang didaftarkan melalui aplikasi otomatis memiliki
            role mahasiswa. Akun admin hanya dapat ditetapkan oleh
            pengelola database.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: SPACING.xl,
      paddingVertical: SPACING.xxl,
      gap: SPACING.lg,
    },
    themeButton: {
      position: 'absolute',
      top: 56,
      right: SPACING.lg,
      zIndex: 1,
    },
    title: {
      ...TYPOGRAPHY.title,
      color: colors.dark,
      textAlign: 'center',
    },
    subtitle: {
      ...TYPOGRAPHY.body,
      color: colors.muted,
      textAlign: 'center',
    },
    logo: {
      alignItems: 'center',
    },
    logoHalo: {
      width: 104,
      height: 104,
      borderRadius: 52,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: colors.primary,
      backgroundColor: colors.primaryLight,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.18,
      shadowRadius: 12,
      elevation: 6,
    },
    authField: {
      height: 56,
      borderRadius: RADIUS.lg,
    },
    authIconContainer: {
      borderRadius: RADIUS.sm,
      backgroundColor: colors.primaryLight,
    },
    note: {
      ...TYPOGRAPHY.caption,
      color: colors.muted,
      textAlign: 'center',
    },
  });
