# AI-LOG

Catatan penggunaan AI pada pengembangan Aplikasi Aspirasi Mahasiswa.
Ganti `[Nama anggota]` dengan nama anggota yang menggunakan bantuan AI.
Jangan mencatat URL proyek, API key, password, atau data pribadi pengguna.

| Tanggal dan anggota | Alat | Tujuan | Ringkasan prompt | Bagian kode/dokumen | Perubahan anggota dan verifikasi |
|---|---|---|---|---|---|
| 21-12-2026, Nahrul Hayat | Copilot SDK di VS Code | Memahami PRD dan memetakan pekerjaan lanjutan proyek | Meminta AI membaca PRD, memeriksa keadaan proyek yang ada, dan menyarankan urutan implementasi | Analisis PRD dan kode starter | Anggota memilih koneksi Supabase sebagai fokus sebelum pemolesan desain |
| 21-12-2026, Nahrul Hayat | Copilot SDK di VS Code | Meninjau aturan database dan transisi status aspirasi | Meminta penjelasan dan pemeriksaan trigger PostgreSQL untuk kepemilikan, role admin, serta transisi status | SQL trigger `validate_aspirasi_update` yang dijalankan di Supabase SQL Editor | Anggota menjalankan query dan memeriksa bahwa trigger validasi serta trigger `updated_at` terpasang |
| 21-12-2026, Nahrul Hayat | Copilot SDK di VS Code | Menghubungkan fitur inti aplikasi ke Supabase sebelum pemolesan desain | Meminta implementasi service/context, navigasi mahasiswa dan admin, CRUD aspirasi, tanggapan, filter, dan status sesuai PRD | `services/aspirasi.js`, `contexts/AspirasiContext.js`, `screens/`, `navigation/`, `.env.example`, `eas.json`, dan `docs/RILIS.md` | AI membuat kerangka implementasi. AI menjalankan `npm test -- --runInBand` (55 tes lulus) dan `npx expo export -p android` (berhasil). Anggota perlu menguji alur serta RLS langsung di Supabase dengan akun uji |
| 21-12-2026, Nahrul Hayat | Copilot SDK di VS Code | Menambahkan pengujian validasi aspirasi | Meminta implementasi validasi judul minimal 5 karakter, isi minimal 20 karakter, kategori wajib, serta pemetaan status | `utils/aspirasi.js` dan `utils/__tests__/aspirasi.test.js` | AI menambahkan unit test dan menjalankan seluruh tes Jest; anggota perlu meninjau serta memahami implementasinya |
| 21-12-2026, Nahrul Hayat | Copilot SDK di VS Code | Memperbarui tampilan daftar dan form aspirasi dengan palet sage | Meminta AI menerapkan penyegaran UI pada layar daftar dan form aspirasi | `screens/AspirasiListScreen.js` dan `screens/AspirasiFormScreen.js` | AI memperbarui tampilan kedua layar; `npm test -- --runInBand` lulus (6 suite, 55 tes). Anggota perlu meninjau tampilan dan menguji alur aspirasi di perangkat |

## Catatan

- Akun mahasiswa/admin, perubahan role, dan data uji harus dikelola serta diuji oleh anggota kelompok di Supabase.
- Nilai `.env` tidak dimasukkan ke repositori. Untuk build EAS, environment Supabase harus diatur pada environment `preview` dan `production`.
- Kode yang dibantu AI perlu dipahami, dijalankan, diuji, dan dapat dijelaskan oleh anggota sebelum di-commit.
