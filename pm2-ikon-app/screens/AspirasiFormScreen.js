import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import FaSolid from '@react-native-vector-icons/fontawesome-free-solid';
import { useAspirasi } from '../contexts/AspirasiContext';
import { useTheme } from '../contexts/ThemeContext';
import { validateAspirasi } from '../utils/aspirasi';

const makePalette = (isDark) => ({
  background: isDark ? '#151615' : '#F7F8F6',
  surface: isDark ? '#232423' : '#ECEEEA',
  primary: isDark ? '#E0ECDC' : '#4B5548',
  accent: isDark ? '#A4AD9E' : '#A3AE9C',
  text: isDark ? '#ECEFEB' : '#1D221C',
  muted: isDark ? '#A4AD9E' : '#596255',
  onPrimary: isDark ? '#151615' : '#FFFFFF',
  error: isDark ? '#F87171' : '#DC2626',
  errorSurface: isDark ? '#352322' : '#FCEBE9',
});

const categoryIcon = (name = '') => {
  const category = name.toLowerCase();
  if (category.includes('akadem')) return 'graduation-cap';
  if (category.includes('fasilitas')) return 'building';
  if (category.includes('kegiatan')) return 'calendar-days';
  if (category.includes('pelayanan')) return 'headset';
  return 'tag';
};

export default function AspirasiFormScreen({ navigation, route }) {
  const existing = route.params?.aspirasi;
  const {
    categories,
    categoriesLoading,
    categoryError,
    create,
    loadCategories,
    update,
  } = useAspirasi();
  const { isDark } = useTheme();
  const palette = useMemo(() => makePalette(isDark), [isDark]);
  const styles = useMemo(() => makeStyles(palette), [palette]);
  const [kategoriId, setKategoriId] = useState(existing?.kategori_id || '');
  const [judul, setJudul] = useState(existing?.judul || '');
  const [isi, setIsi] = useState(existing?.isi || '');
  const [focusedField, setFocusedField] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const simpan = async () => {
    const validation = validateAspirasi({ kategoriId, judul, isi });
    setErrors(validation);
    setSubmitError('');
    if (Object.keys(validation).length) return;

    setSaving(true);
    try {
      const payload = {
        kategoriId,
        judul: judul.trim(),
        isi: isi.trim(),
      };
      if (existing) {
        await update({ id: existing.id, ...payload });
      } else {
        await create(payload);
      }
      navigation.goBack();
    } catch (error) {
      setSubmitError(error.message || 'Gagal menyimpan aspirasi.');
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field, setter) => (value) => {
    setter(value);
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }));
  };

  return (
    <View style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.keyboardArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.intro}>
            <Text style={styles.introText}>
              Pilih kategori dan sampaikan aspirasi dengan jelas.
            </Text>
          </View>

          {submitError ? (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <FaSolid
                name="triangle-exclamation"
                size={16}
                color={palette.error}
              />
              <Text style={styles.errorBannerText}>{submitError}</Text>
            </View>
          ) : null}

          {categoryError ? (
            <View style={styles.categoryError}>
              <Text style={styles.errorText}>{categoryError}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={loadCategories}
                style={styles.retryButton}
              >
                <Text style={styles.retryText}>Muat ulang kategori</Text>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Text style={styles.sectionNumber}>1. </Text>
              Pilih kategori
            </Text>
            {categoriesLoading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color={palette.primary} />
                <Text style={styles.helper}>Memuat kategori...</Text>
              </View>
            ) : categories.length ? (
              <View style={styles.categoryGrid}>
                {categories.map((category) => {
                  const selected = category.id === kategoriId;
                  return (
                    <Pressable
                      key={category.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        setKategoriId(category.id);
                        setErrors((current) => ({
                          ...current,
                          kategoriId: '',
                        }));
                      }}
                      style={({ pressed }) => [
                        styles.category,
                        selected && styles.categorySelected,
                        pressed && styles.categoryPressed,
                      ]}
                    >
                      <FaSolid
                        name={categoryIcon(category.nama_kategori)}
                        size={18}
                        color={selected ? palette.onPrimary : palette.primary}
                      />
                      <Text
                        style={[
                          styles.categoryText,
                          selected && styles.categoryTextSelected,
                        ]}
                        numberOfLines={2}
                      >
                        {category.nama_kategori}
                      </Text>
                      {selected ? (
                        <FaSolid
                          name="check"
                          size={14}
                          color={palette.onPrimary}
                        />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <Text style={styles.helper}>Kategori belum tersedia.</Text>
            )}
            {errors.kategoriId ? (
              <Text style={styles.errorText}>{errors.kategoriId}</Text>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Text style={styles.sectionNumber}>2. </Text>
              Judul aspirasi
            </Text>
            <TextInput
              value={judul}
              onChangeText={updateField('judul', setJudul)}
              onFocus={() => setFocusedField('judul')}
              onBlur={() => setFocusedField('')}
              placeholder="Contoh: Perbaikan fasilitas kelas"
              placeholderTextColor={palette.muted}
              maxLength={100}
              returnKeyType="next"
              selectionColor={palette.primary}
              style={[
                styles.input,
                focusedField === 'judul' && styles.inputFocused,
                errors.judul && styles.inputError,
              ]}
              accessibilityLabel="Judul aspirasi"
            />
            <View style={styles.fieldFooter}>
              <Text style={errors.judul ? styles.errorText : styles.helper}>
                {errors.judul || ' '}
              </Text>
              <Text style={styles.helper}>{judul.length}/100</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Text style={styles.sectionNumber}>3. </Text>
              Isi aspirasi
            </Text>
            <TextInput
              value={isi}
              onChangeText={updateField('isi', setIsi)}
              onFocus={() => setFocusedField('isi')}
              onBlur={() => setFocusedField('')}
              placeholder="Jelaskan aspirasi Anda dengan jelas"
              placeholderTextColor={palette.muted}
              multiline
              textAlignVertical="top"
              maxLength={2000}
              selectionColor={palette.primary}
              style={[
                styles.textArea,
                focusedField === 'isi' && styles.inputFocused,
                errors.isi && styles.inputError,
              ]}
              accessibilityLabel="Isi aspirasi"
            />
            <View style={styles.fieldFooter}>
              <Text style={errors.isi ? styles.errorText : styles.helper}>
                {errors.isi || 'Minimal 20 karakter.'}
              </Text>
              <Text style={styles.helper}>{isi.length}/2000</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
              saving && styles.buttonDisabled,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Batal</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: saving }}
            disabled={saving}
            onPress={simpan}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
              saving && styles.buttonDisabled,
            ]}
          >
            {saving ? (
              <ActivityIndicator color={palette.onPrimary} />
            ) : (
              <>
                <FaSolid
                  name="floppy-disk"
                  size={16}
                  color={palette.onPrimary}
                />
                <Text style={styles.primaryButtonText}>Simpan</Text>
              </>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const makeStyles = (palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: palette.background },
    keyboardArea: { flex: 1 },
    content: { padding: 20, paddingBottom: 28, gap: 24 },
    intro: { marginBottom: -8 },
    introText: { color: palette.muted, fontSize: 15, lineHeight: 22 },
    section: { gap: 10 },
    sectionTitle: {
      color: palette.text,
      fontSize: 17,
      lineHeight: 24,
      fontWeight: '700',
    },
    sectionNumber: { color: palette.primary },
    categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    category: {
      flexBasis: '47%',
      flexGrow: 1,
      minHeight: 68,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 12,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: palette.accent,
      backgroundColor: palette.surface,
    },
    categorySelected: {
      backgroundColor: palette.primary,
      borderColor: palette.primary,
    },
    categoryPressed: { opacity: 0.82 },
    categoryText: {
      flex: 1,
      color: palette.text,
      fontSize: 14,
      lineHeight: 19,
      fontWeight: '600',
    },
    categoryTextSelected: { color: palette.onPrimary },
    input: {
      minHeight: 52,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: palette.accent,
      borderRadius: 10,
      backgroundColor: palette.surface,
      color: palette.text,
      fontSize: 16,
    },
    textArea: {
      minHeight: 150,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: palette.accent,
      borderRadius: 10,
      backgroundColor: palette.surface,
      color: palette.text,
      fontSize: 16,
      lineHeight: 23,
    },
    inputFocused: { borderWidth: 2, borderColor: palette.primary },
    inputError: { borderColor: palette.error },
    fieldFooter: {
      minHeight: 18,
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 8,
    },
    helper: { color: palette.muted, fontSize: 13, lineHeight: 18 },
    errorText: { color: palette.error, fontSize: 13, lineHeight: 18 },
    loadingRow: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    categoryError: {
      gap: 8,
      padding: 12,
      borderRadius: 10,
      backgroundColor: palette.errorSurface,
    },
    retryButton: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
    retryText: { color: palette.error, fontSize: 14, fontWeight: '700' },
    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 12,
      borderRadius: 10,
      backgroundColor: palette.errorSurface,
    },
    errorBannerText: {
      flex: 1,
      color: palette.error,
      fontSize: 14,
      lineHeight: 20,
    },
    footer: {
      flexDirection: 'row',
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: palette.accent,
      backgroundColor: palette.background,
    },
    primaryButton: {
      flex: 1,
      minHeight: 50,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
      borderRadius: 10,
      backgroundColor: palette.primary,
    },
    secondaryButton: {
      flex: 1,
      minHeight: 50,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: palette.accent,
      borderRadius: 10,
      backgroundColor: palette.surface,
    },
    primaryButtonText: {
      color: palette.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    secondaryButtonText: {
      color: palette.text,
      fontSize: 16,
      fontWeight: '700',
    },
    buttonPressed: { opacity: 0.82 },
    buttonDisabled: { opacity: 0.55 },
  });
