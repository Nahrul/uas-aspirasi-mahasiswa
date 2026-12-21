export function validateAspirasi({ kategoriId, judul, isi }) {
  const errors = {};

  if (!kategoriId) errors.kategoriId = 'Kategori wajib dipilih.';
  if (!judul?.trim()) {
    errors.judul = 'Judul wajib diisi.';
  } else if (judul.trim().length < 5) {
    errors.judul = 'Judul minimal 5 karakter.';
  }

  if (!isi?.trim()) {
    errors.isi = 'Isi aspirasi wajib diisi.';
  } else if (isi.trim().length < 20) {
    errors.isi = 'Isi aspirasi minimal 20 karakter.';
  }

  return errors;
}

export function statusVariant(status) {
  if (status === 'SELESAI') return 'success';
  if (status === 'DITOLAK') return 'danger';
  if (status === 'DIPROSES') return 'warning';
  return 'primary';
}

export function formatTanggal(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
