import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View } from 'react-native';
import AccountScreen from '../screens/AccountScreen';
import AdminAspirasiDetailScreen from '../screens/AdminAspirasiDetailScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import HeaderIconButton from '../components/HeaderIconButton';
import ThemeToggleButton from '../components/ThemeToggleButton';
import { stackScreenOptions } from './screenOptions';

const Stack = createNativeStackNavigator();

export default function AdminStack() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="DashboardAdmin"
        component={AdminDashboardScreen}
        options={({ navigation }) => ({
          title: 'Dashboard Admin',
          headerRight: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ThemeToggleButton />
              <HeaderIconButton
                icon="user"
                accessibilityLabel="Akun Admin"
                onPress={() => navigation.navigate('Akun')}
              />
            </View>
          ),
        })}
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
