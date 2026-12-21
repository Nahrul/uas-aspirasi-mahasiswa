// constants/theme.js
// Design tokens: satu sumber nilai warna, tipografi, spacing,
// radius, dan bayangan untuk seluruh komponen aplikasi.

// 1. Warna
// Dua mode memakai token yang sama agar seluruh halaman mengambil
// warna dari ThemeContext, bukan mendefinisikan palet lokal.
const makePalette = (isDark) => {
  const palette = {
    background: isDark ? '#151615' : '#F7F8F6',
    surface: isDark ? '#232423' : '#ECEEEA',
    primary: isDark ? '#55ad38' : '#064cac',
    accent: isDark ? '#A4AD9E' : '#A3AE9C',
    text: isDark ? '#ECEFEB' : '#1D221C',
    muted: isDark ? '#A4AD9E' : '#596255',
    onPrimary: isDark ? '#151615' : '#FFFFFF',
    error: isDark ? '#F87171' : '#DC2626',
    errorSurface: isDark ? '#352322' : '#FCEBE9',
    success: isDark ? '#4ADE80' : '#16A34A',
    warning: isDark ? '#FBBF24' : '#D97706',
    info: isDark ? '#60A5FA' : '#2563EB',
    primaryLight: isDark ? '#30382F' : '#E6EAE3',
    border: isDark ? '#3A3D38' : '#D7DBD4',
    successLight: isDark ? '#15302A' : '#E6F6EC',
    warningLight: isDark ? '#3A2C14' : '#FFF4E0',
  };

  return {
    ...palette,
    card: palette.surface,
    dark: palette.text,
    white: '#FFFFFF',
    danger: palette.error,
    dangerLight: palette.errorSurface,
  };
};

export const LIGHT_COLORS = makePalette(false);
export const DARK_COLORS = makePalette(true);
 
// Token lama tetap ada agar file yang belum diubah tidak rusak.
// Nilainya sama dengan palet terang.
export const COLORS = LIGHT_COLORS;
 
// 2. Tipografi (skala ukuran huruf)
export const TYPOGRAPHY = {
  title: { fontSize: 24, lineHeight: 32, fontWeight: 'bold' },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: 'bold' },
  body: { fontSize: 16, lineHeight: 24 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 16 },
};
 
// 3. Spacing (kelipatan 4)
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};
 
// 4. Radius sudut
export const RADIUS = {
  sm: 6,
  md: 10,
  lg: 12,
  pill: 999,
};
 
// 5. Bayangan
export const SHADOWS = {
  card: { boxShadow: '0px 2px 8px rgba(18, 32, 61, 0.08)' },
};
 
// Token lama (Pertemuan 3-4) tetap ada agar komponen lama tidak
// rusak. Nilainya kini diambil dari token baru.
export const SIZES = {
  iconSm: 16,
  iconMd: 20,
  iconLg: 28,
  radius: RADIUS.lg,
  padding: SPACING.lg,
};