import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AccountScreen from '../screens/AccountScreen';
import AdminAspirasiDetailScreen from '../screens/AdminAspirasiDetailScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import { stackScreenOptions } from './screenOptions';

const Stack = createNativeStackNavigator();

export default function AdminStack() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="DashboardAdmin"
        component={AdminDashboardScreen}
        options={{ title: 'Dashboard Admin' }}
      />
      <Stack.Screen
        name="DetailAspirasiAdmin"
        component={AdminAspirasiDetailScreen}
        options={{ title: 'Proses Aspirasi' }}
      />
      <Stack.Screen
        name="Akun"
        component={AccountScreen}
        options={{ title: 'Profil Admin' }}
      />
    </Stack.Navigator>
  );
}
