import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AccountScreen from '../screens/AccountScreen';
import AspirasiDetailScreen from '../screens/AspirasiDetailScreen';
import AspirasiFormScreen from '../screens/AspirasiFormScreen';
import AspirasiListScreen from '../screens/AspirasiListScreen';
import { stackScreenOptions } from './screenOptions';

const Stack = createNativeStackNavigator();

export default function AspirasiStack() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="DaftarAspirasi"
        component={AspirasiListScreen}
        options={{ title: 'Aspirasi Saya' }}
      />
      <Stack.Screen
        name="DetailAspirasi"
        component={AspirasiDetailScreen}
        options={{ title: 'Detail Aspirasi' }}
      />
      <Stack.Screen
        name="TambahAspirasi"
        component={AspirasiFormScreen}
        options={{ title: 'Aspirasi Baru' }}
      />
      <Stack.Screen
        name="EditAspirasi"
        component={AspirasiFormScreen}
        options={{ title: 'Ubah Aspirasi' }}
      />
      <Stack.Screen
        name="Akun"
        component={AccountScreen}
        options={{ title: 'Profil' }}
      />
    </Stack.Navigator>
  );
}
