// components/AppInput.js
// Presentational component: kolom isian dengan label, ikon, pesan
// bantuan atau error, penghitung karakter, dan tombol lihat sandi.
 
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import FaSolid from '@react-native-vector-icons/fontawesome-free-solid';
import { RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
 
export default function AppInput({
  label,
  value = '',
  onChangeText,
  onBlur,
  icon,
  error,
  helper,
  secureTextEntry = false,
  editable = true,
  maxLength,
  style,
  fieldStyle,
  iconContainerStyle,
  ...rest
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
 
  // Warna garis tepi dan ikon: error > fokus > normal
  let accent = colors.border;
  if (error) {
    accent = colors.danger;
  } else if (focused) {
    accent = colors.primary;
  }
  const iconColor = accent === colors.border ? colors.muted : accent;
 
  const handleBlur = (event) => {
    setFocused(false);
    onBlur?.(event);
  };
 
  // Baris bawah tampil jika ada error, helper, atau maxLength
  const showFooter = Boolean(error || helper || maxLength);
 
  return (
    <View style={[styles.wrapper, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
 
      <View
        style={[
          styles.field,
          { borderColor: accent },
          editable ? null : styles.fieldDisabled,
          fieldStyle,
        ]}
      >
        {icon ? (
          iconContainerStyle ? (
            <View style={[styles.iconContainer, iconContainerStyle]}>
              <FaSolid name={icon} size={16} color={iconColor} />
            </View>
          ) : (
            <FaSolid name={icon} size={16} color={iconColor} />
          )
        ) : null}
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          editable={editable}
          maxLength={maxLength}
          secureTextEntry={secureTextEntry ? hidden : false}
          placeholderTextColor={colors.muted}
          accessibilityLabel={label}
          {...rest}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setHidden(!hidden)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={
              hidden ? 'Tampilkan kata sandi' : 'Sembunyikan kata sandi'
            }
          >
            <FaSolid
              name={hidden ? 'eye' : 'eye-slash'}
              size={16}
              color={colors.muted}
            />
          </Pressable>
        ) : null}
      </View>
 
      {showFooter ? (
        <View style={styles.footer}>
          {error ? (
            <View style={styles.errorRow}>
              <FaSolid
                name="circle-exclamation"
                size={12}
                color={colors.danger}
              />
              <Text style={styles.error}>{error}</Text>
            </View>
          ) : (
            <Text style={styles.helper}>{helper}</Text>
          )}
          {maxLength ? (
            <Text style={styles.helper}>
              {value.length}/{maxLength}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
 
const makeStyles = (colors) =>
  StyleSheet.create({
  wrapper: {
    gap: SPACING.xs,
  },
  label: {
    ...TYPOGRAPHY.label,
    color: colors.dark,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    height: 48,
    paddingHorizontal: SPACING.md,
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    backgroundColor: colors.card,
  },
  fieldDisabled: {
    backgroundColor: colors.background,
    opacity: 0.7,
  },
  iconContainer: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: TYPOGRAPHY.body.fontSize,
    color: colors.dark,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  errorRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  error: {
    ...TYPOGRAPHY.caption,
    color: colors.danger,
  },
  helper: {
    ...TYPOGRAPHY.caption,
    color: colors.muted,
  },
});