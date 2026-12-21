// components/AppBadge.js
// Presentational component: label kecil berbentuk kapsul untuk
// menandai status, kategori, atau jumlah.
 
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import FaSolid from '@react-native-vector-icons/fontawesome-free-solid';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
 
// Pasangan warna latar (bg) dan warna teks (text) setiap variant
const makeVariants = (colors) => ({
  neutral: { bg: colors.border, text: colors.text },
  primary: { bg: colors.primaryLight, text: colors.primary },
  success: { bg: colors.successLight, text: colors.success },
  warning: { bg: colors.warningLight, text: colors.warning },
  danger: { bg: colors.dangerLight, text: colors.danger },
});
 
const BADGE_SIZES = {
  sm: { paddingV: 2, paddingH: SPACING.sm, fontSize: 11, icon: 10 },
  md: { paddingV: SPACING.xs, paddingH: 10, fontSize: 12, icon: 12 },
};
 
export default function AppBadge({
  label,
  variant = 'neutral',
  size = 'md',
  icon,
  solid = false,
  style,
}) {
  const { colors } = useTheme();
  const variants = useMemo(() => makeVariants(colors), [colors]);
  const v = variants[variant] ?? variants.neutral;
  const s = BADGE_SIZES[size] ?? BADGE_SIZES.md;
 
  // solid: latar berwarna penuh dan teks putih
  const bg = solid ? v.text : v.bg;
  const fg = solid
    ? variant === 'primary'
      ? colors.onPrimary
      : colors.white
    : v.text;
 
  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: bg,
          paddingVertical: s.paddingV,
          paddingHorizontal: s.paddingH,
        },
        style,
      ]}
    >
      {icon ? <FaSolid name={icon} size={s.icon} color={fg} /> : null}
      <Text style={[styles.label, { fontSize: s.fontSize, color: fg }]}>
        {label}
      </Text>
    </View>
  );
}
 
const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    borderRadius: RADIUS.pill,
  },
  label: {
    fontWeight: 'bold',
  },
});