// navigation/MainApp.js
// Pertemuan 10: pintu masuk navigasi setelah pengguna login.

import { Alert, View } from 'react-native';
import { useMemo } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AppButton from '../components/AppButton';
import StateMessage from '../components/StateMessage';
import { AspirasiProvider } from '../contexts/AspirasiContext';
import { useSession } from '../contexts/SessionContext';
import { useTheme } from '../contexts/ThemeContext';
import AdminStack from './AdminStack';
import AspirasiStack from './AspirasiStack';
import { makeNavigationTheme } from './navigationTheme';

export default function MainApp() {
  const { colors, isDark } = useTheme();
  const { user, logout } = useSession();
  const theme = useMemo(
    () => makeNavigationTheme(colors, isDark),
    [colors, isDark],
  );

  if (user?.role !== 'mahasiswa' && user?.role !== 'admin') {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <StateMessage
          tone="danger"
          title="Peran akun tidak dikenali"
          message="Hubungi pengelola aplikasi untuk memeriksa profil akun."
        />
        <AppButton
          title="Keluar"
          variant="outline"
          style={{ alignSelf: 'center' }}
          onPress={async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert('Gagal keluar', error.message || 'Silakan coba lagi.');
            }
          }}
        />
      </View>
    );
  }

  return (
    <AspirasiProvider>
      <NavigationContainer theme={theme}>
        {user.role === 'admin' ? <AdminStack /> : <AspirasiStack />}
      </NavigationContainer>
    </AspirasiProvider>
  );
}
