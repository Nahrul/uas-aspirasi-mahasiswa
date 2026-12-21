import { formatTanggal, statusVariant, validateAspirasi } from '../aspirasi';

describe('validateAspirasi', () => {
  test('menerima aspirasi yang valid', () => {
    expect(
      validateAspirasi({
        kategoriId: 'kategori-1',
        judul: 'Perbaikan parkir',
        isi: 'Mohon tambahkan penerangan di area parkir kampus.',
      }),
    ).toEqual({});
  });

  test('menolak kategori kosong dan teks di bawah batas minimum', () => {
    expect(
      validateAspirasi({
        kategoriId: '',
        judul: 'Tes',
        isi: 'Pendek',
      }),
    ).toEqual({
      kategoriId: 'Kategori wajib dipilih.',
      judul: 'Judul minimal 5 karakter.',
      isi: 'Isi aspirasi minimal 20 karakter.',
    });
  });
});

describe('statusVariant', () => {
  test.each([
    ['BARU', 'primary'],
    ['DIPROSES', 'warning'],
    ['SELESAI', 'success'],
    ['DITOLAK', 'danger'],
  ])('memetakan status %s', (status, variant) => {
    expect(statusVariant(status)).toBe(variant);
  });
});

describe('formatTanggal', () => {
  test('menghasilkan tanggal berbahasa Indonesia', () => {
    expect(formatTanggal('2026-12-21T00:00:00.000Z')).toContain('2026');
  });
});
