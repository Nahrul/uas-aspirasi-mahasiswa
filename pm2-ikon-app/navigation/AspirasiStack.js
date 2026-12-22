import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View } from 'react-native';
import AccountScreen from '../screens/AccountScreen';
import AspirasiDetailScreen from '../screens/AspirasiDetailScreen';
import AspirasiFormScreen from '../screens/AspirasiFormScreen';
import AspirasiListScreen from '../screens/AspirasiListScreen';
import HeaderIconButton from '../components/HeaderIconButton';
import ThemeToggleButton from '../components/ThemeToggleButton';
import { stackScreenOptions } from './screenOptions';

const Stack = createNativeStackNavigator();

export default function AspirasiStack() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="DaftarAspirasi"
        component={AspirasiListScreen}
        options={({ navigation }) => ({
          title: 'Aspirasi Saya',
          headerRight: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ThemeToggleButton />
              <HeaderIconButton
                icon="user"
                accessibilityLabel="Akun"
                onPress={() => navigation.navigate('Akun')}
              />
            </View>
          ),
        })}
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
