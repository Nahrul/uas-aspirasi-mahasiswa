import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import AppCard from '../components/AppCard';
import AppInput from '../components/AppInput';
import ErrorBanner from '../components/ErrorBanner';
import { useAspirasi } from '../contexts/AspirasiContext';
import { useTheme } from '../contexts/ThemeContext';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { validateAspirasi } from '../utils/aspirasi';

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
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [kategoriId, setKategoriId] = useState(existing?.kategori_id || '');
  const [judul, setJudul] = useState(existing?.judul || '');
  const [isi, setIsi] = useState(existing?.isi || '');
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

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <AppCard
        title={existing ? 'Ubah Aspirasi' : 'Aspirasi Baru'}
        subtitle="Lengkapi kategori, judul, dan isi aspirasi."
        icon="comment-medical"
      >
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Kategori</Text>
          {categoriesLoading ? (
            <Text style={styles.helper}>Memuat kategori...</Text>
          ) : null}
          {categoryError ? (
            <View style={styles.fieldGroup}>
              <Text style={styles.error}>{categoryError}</Text>
              <AppButton
                title="Muat ulang kategori"
                variant="outline"
                onPress={loadCategories}
              />
            </View>
          ) : null}
          <View style={styles.categoryList}>
            {categories.map((category) => {
              const selected = category.id === kategoriId;
              return (
                <Pressable
                  key={category.id}
                  disabled={saving}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setKategoriId(category.id);
                    setErrors((current) => ({ ...current, kategoriId: '' }));
                  }}
                  style={[
                    styles.category,
                    selected ? styles.categorySelected : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selected ? styles.categoryTextSelected : null,
                    ]}
                  >
                    {category.nama_kategori}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {errors.kategoriId ? (
            <Text style={styles.error}>{errors.kategoriId}</Text>
          ) : null}
        </View>

        <View style={styles.fieldGroup}>
          <AppInput
            label="Judul"
            icon="heading"
            value={judul}
            editable={!saving}
            placeholder="Minimal 5 karakter"
            onChangeText={(value) => {
              setJudul(value);
              if (errors.judul) {
                setErrors((current) => ({ ...current, judul: '' }));
              }
            }}
            error={errors.judul}
            maxLength={100}
          />
          <View style={styles.fieldFooter}>
            <Text style={styles.helper}>Minimal 5 karakter.</Text>
            <Text style={styles.helper}>{judul.trim().length}/100</Text>
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Isi Aspirasi</Text>
          <TextInput
            value={isi}
            editable={!saving}
            onChangeText={(value) => {
              setIsi(value);
              if (errors.isi) {
                setErrors((current) => ({ ...current, isi: '' }));
              }
            }}
            placeholder="Jelaskan aspirasi Anda dengan jelas"
            placeholderTextColor={colors.muted}
            multiline
            textAlignVertical="top"
            maxLength={2000}
            style={[styles.textArea, errors.isi ? styles.textAreaError : null]}
            accessibilityLabel="Isi Aspirasi"
          />
          <View style={styles.fieldFooter}>
            <Text style={errors.isi ? styles.error : styles.helper}>
              {errors.isi || 'Minimal 20 karakter.'}
            </Text>
            <Text style={styles.helper}>{isi.trim().length}/2000</Text>
          </View>
        </View>
      </AppCard>

      <ErrorBanner message={submitError} />
      <View style={styles.actions}>
        <AppButton
          title="Batal"
          variant="outline"
          style={styles.flex}
          disabled={saving}
          onPress={() => navigation.goBack()}
        />
        <AppButton
          title="Simpan"
          icon="floppy-disk"
          style={styles.flex}
          loading={saving}
          disabled={saving}
          onPress={simpan}
        />
      </View>
    </ScrollView>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: {
      padding: SPACING.lg,
      paddingBottom: SPACING.xxl,
      gap: SPACING.lg,
    },
    label: { ...TYPOGRAPHY.label, color: colors.dark },
    categoryList: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
    category: {
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
      borderRadius: 999,
      paddingHorizontal: SPACING.md,
      paddingVertical: SPACING.sm,
    },
    categorySelected: {
      borderColor: colors.primary,
      backgroundColor: colors.primaryLight,
    },
    categoryText: { ...TYPOGRAPHY.caption, color: colors.text },
    categoryTextSelected: { color: colors.primary, fontWeight: '700' },
    error: { ...TYPOGRAPHY.caption, color: colors.danger },
    helper: { ...TYPOGRAPHY.caption, color: colors.muted },
    fieldGroup: { gap: SPACING.xs },
    textArea: {
      minHeight: 140,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: 10,
      padding: SPACING.md,
      backgroundColor: colors.card,
      color: colors.dark,
      fontSize: TYPOGRAPHY.body.fontSize,
    },
    textAreaError: { borderColor: colors.danger },
    fieldFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: SPACING.sm,
    },
    actions: { flexDirection: 'row', gap: SPACING.md },
    flex: { flex: 1 },
  });