import { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import PressableScale from './PressableScale';
import FaSolid from '@react-native-vector-icons/fontawesome-free-solid';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
 
// Warna untuk setiap variant tombol
const makeVariants = (colors) => ({
  primary: {
    bg: colors.primary,
    text: colors.onPrimary,
    border: colors.primary,
  },
  secondary: {
    bg: colors.primaryLight,
    text: colors.primary,
    border: colors.primaryLight,
  },
  outline: {
    bg: 'transparent',
    text: colors.primary,
    border: colors.primary,
  },
  ghost: { bg: 'transparent', text: colors.primary, border: 'transparent' },
  danger: { bg: colors.danger, text: colors.white, border: colors.danger },
});
 
// Ukuran untuk setiap size tombol (termasuk ukuran ikon dan jarak)
const BUTTON_SIZES = {
  sm: { height: 36, paddingHorizontal: 12, fontSize: 14, icon: 14, gap: 6 },
  md: { height: 44, paddingHorizontal: 16, fontSize: 16, icon: 16, gap: 8 },
  lg: {
    height: 52,
    paddingHorizontal: 20,
    fontSize: 18,
    icon: 18,
    gap: 10,
  },
};
 
export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  disabled = false,
  loading = false,
  fullWidth = false,
  accessibilityLabel,
  style,
}) {
  const { colors } = useTheme();
  const variants = useMemo(() => makeVariants(colors), [colors]);
 
  const v = variants[variant] ?? variants.primary;
  const s = BUTTON_SIZES[size] ?? BUTTON_SIZES.md;

  // Tombol tidak bisa ditekan saat disabled ATAU saat loading
  const isDisabled = disabled || loading;
  // Tombol ikon saja: ada ikon tetapi tidak ada teks
  const iconOnly = !title ? Boolean(icon) : false;

  // Saat loading, ikon diganti indikator putar
  let iconElement = null;
  if (loading) {
    iconElement = <ActivityIndicator size="small" color={v.text} />;
  } else if (icon) {
    iconElement = <FaSolid name={icon} size={s.icon} color={v.text} />;
  }

  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      android_ripple={{ color: "rgba(0, 0, 0, 0.12)" }}
      style={[
        styles.base,
        {
          height: s.height,
          paddingHorizontal: iconOnly ? 0 : s.paddingHorizontal,
          width: iconOnly ? s.height : undefined,
          gap: s.gap,
          backgroundColor: v.bg,
          borderColor: v.border,
        },
        iconPosition === "right" ? styles.reverse : null,
        fullWidth ? styles.fullWidth : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {iconElement}
      {title ? (
        <Text style={[styles.title, { fontSize: s.fontSize, color: v.text }]}>
          {title}
        </Text>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1.5,
    overflow: "hidden",
  },
  reverse: {
    flexDirection: "row-reverse",
  },
  fullWidth: {
    alignSelf: "stretch",
  },
  disabled: {
    opacity: 0.5,
  },
  title: {
    fontWeight: "bold",
  },
});
