import { DARK_COLORS, LIGHT_COLORS } from '../theme';

describe('theme palettes', () => {
  test('uses the aspirasi palette in light and dark modes', () => {
    expect(LIGHT_COLORS).toMatchObject({
      background: '#F7F8F6',
      surface: '#ECEEEA',
      primary: '#4B5548',
      accent: '#A3AE9C',
      text: '#1D221C',
      muted: '#596255',
      onPrimary: '#FFFFFF',
      error: '#DC2626',
      errorSurface: '#FCEBE9',
    });
    expect(DARK_COLORS).toMatchObject({
      background: '#151615',
      surface: '#232423',
      primary: '#E0ECDC',
      accent: '#A4AD9E',
      text: '#ECEFEB',
      muted: '#A4AD9E',
      onPrimary: '#151615',
      error: '#F87171',
      errorSurface: '#352322',
    });
  });

  test('keeps existing component color tokens available', () => {
    expect(LIGHT_COLORS).toMatchObject({
      card: LIGHT_COLORS.surface,
      dark: LIGHT_COLORS.text,
      danger: LIGHT_COLORS.error,
      dangerLight: LIGHT_COLORS.errorSurface,
      success: expect.any(String),
      successLight: expect.any(String),
      warning: expect.any(String),
      warningLight: expect.any(String),
      info: expect.any(String),
    });
  });
});
