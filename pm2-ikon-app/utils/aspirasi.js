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

export function statusLabel(status) {
  const labels = {
    BARU: 'Baru',
    DIPROSES: 'Diproses',
    SELESAI: 'Selesai',
    DITOLAK: 'Ditolak',
  };
  return labels[status] || status || 'Baru';
}

export function canEditOrDelete(status) {
  return status === 'BARU';
}

export function formatTanggal(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}