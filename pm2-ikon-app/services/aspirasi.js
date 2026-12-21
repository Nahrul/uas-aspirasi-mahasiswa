import { supabase } from './supabase';

const ASPIRASI_FIELDS =
  'id, mahasiswa_id, kategori_id, judul, isi, status, alasan_penolakan, created_at, updated_at, kategori(nama_kategori)';

export async function getKategori() {
  const { data, error } = await supabase
    .from('kategori')
    .select('id, nama_kategori, deskripsi')
    .order('nama_kategori');

  if (error) throw error;
  return data;
}

export async function getAspirasiMahasiswa(mahasiswaId) {
  const { data, error } = await supabase
    .from('aspirasi')
    .select(ASPIRASI_FIELDS)
    .eq('mahasiswa_id', mahasiswaId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function getSemuaAspirasi({ status, kategoriId } = {}) {
  let query = supabase
    .from('aspirasi')
    .select(
      `${ASPIRASI_FIELDS}, mahasiswa:profiles!aspirasi_mahasiswa_id_fkey(nama_lengkap, nim)`,
    )
    .order('created_at', { ascending: false });

  if (status) query = query.eq('status', status);
  if (kategoriId) query = query.eq('kategori_id', kategoriId);

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getDetailAspirasi(id) {
  const { data, error } = await supabase
    .from('aspirasi')
    .select(
      `${ASPIRASI_FIELDS}, mahasiswa:profiles!aspirasi_mahasiswa_id_fkey(nama_lengkap, nim)`,
    )
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

export async function getTanggapan(aspirasiId) {
  const { data, error } = await supabase
    .from('tanggapan')
    .select(
      'id, isi_tanggapan, created_at, admin:profiles!tanggapan_admin_id_fkey(nama_lengkap)',
    )
    .eq('aspirasi_id', aspirasiId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function buatAspirasi({ mahasiswaId, kategoriId, judul, isi }) {
  const { data, error } = await supabase
    .from('aspirasi')
    .insert({
      mahasiswa_id: mahasiswaId,
      kategori_id: kategoriId,
      judul: judul.trim(),
      isi: isi.trim(),
      status: 'BARU',
    })
    .select(ASPIRASI_FIELDS)
    .single();

  if (error) throw error;
  return data;
}

export async function ubahAspirasi({ id, kategoriId, judul, isi }) {
  const { data, error } = await supabase
    .from('aspirasi')
    .update({
      kategori_id: kategoriId,
      judul: judul.trim(),
      isi: isi.trim(),
    })
    .eq('id', id)
    .select(ASPIRASI_FIELDS)
    .single();

  if (error) throw error;
  return data;
}

export async function hapusAspirasi(id) {
  const { error } = await supabase
    .from('aspirasi')
    .delete()
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
}

export async function buatTanggapan({ aspirasiId, adminId, isi }) {
  const { data, error } = await supabase
    .from('tanggapan')
    .insert({
      aspirasi_id: aspirasiId,
      admin_id: adminId,
      isi_tanggapan: isi.trim(),
    })
    .select(
      'id, isi_tanggapan, created_at, admin:profiles!tanggapan_admin_id_fkey(nama_lengkap)',
    )
    .single();

  if (error) throw error;
  return data;
}

export async function ubahStatusAspirasi({
  id,
  status,
  alasanPenolakan = '',
}) {
  const { data, error } = await supabase
    .from('aspirasi')
    .update({
      status,
      alasan_penolakan:
        status === 'DITOLAK' ? alasanPenolakan.trim() : null,
    })
    .eq('id', id)
    .select(ASPIRASI_FIELDS)
    .single();

  if (error) throw error;
  return data;
}
