// components/IconCircle.js
// Presentational component: ikon berada tepat di tengah lingkaran berwarna.
// Pertemuan 9: warna bawaan diambil dari tema aktif (ThemeContext).
 
import { StyleSheet, View } from 'react-native';
import FaSolid from '@react-native-vector-icons/fontawesome-free-solid';
import { SIZES } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
 
export default function IconCircle({
  icon,
  diameter = 44,
  size = SIZES.iconMd,
  color,
  background,
}) {
  const { colors } = useTheme();
  const usesPrimaryBackground =
    background === undefined ||
    background === null ||
    background === colors.primary;
 
  return (
    <View
      style={[
        styles.circle,
        {
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          backgroundColor: background ?? colors.primary,
        },
      ]}
    >
      <FaSolid
        name={icon}
        size={size}
        color={color ?? (usesPrimaryBackground ? colors.onPrimary : colors.white)}
      />
    </View>
  );
}
 
const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
