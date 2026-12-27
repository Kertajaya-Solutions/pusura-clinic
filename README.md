Klinik Pusura: mockup yang bisa diklik untuk website, ERP, dan LMS klinik.\
Semua data adalah **data contoh**. Tidak ada login, database, atau koneksi ke sistem luar.\
Menjalankan: `npm ci && npm run build && npm start`, lalu buka http://localhost:3000 (Node.js 22.18 atau lebih baru).

Repositori ini publik supaya update otomatis masuk ke Vercel. Foto dan logo milik Klinik Pusura, jangan dipakai ulang. Jangan pernah menaruh `.env`, kata sandi, atau data pasien asli di sini.

## Menjalankan demo

Perlu Node.js 22.18 atau lebih baru.

```sh
npm ci          # sekali saja, perlu internet
npm run build   # membuat folder out/
npm start       # buka http://localhost:3000
```

Setelah `npm run build`, demo jalan tanpa internet. Kalau port 3000 terpakai: `PORT=3001 npm start`.

Pemeriksaan: `npm run typecheck`, `npm test`, `npm run build`.

## Naskah presenter

Siapkan **dua tab** di browser yang sama. Tab A untuk website (lebar HP, sekitar 390 px). Tab B untuk ERP (lebar 1366 px). Tekan **Reset demo** sebelum mulai.

Tanggal demo di dalam aplikasi selalu **29 Desember 2026**. Tetap di cabang **Yos Sudarso**, karena layar pendaftaran dan apotek menampilkan semua cabang sekaligus.

Booking untuk besok tidak bisa didaftarkan hari ini. Pakai jam **hari ini**.

**1. Website (tab A)**
1. Tunjukkan Beranda: sambutan bersama Sura dan tiga pintu. Tekan **Untuk anak saya** untuk kunjungan pertama. Lalu buka **Menu**, tekan **Jadwal dokter**. Tunjukkan jam yang penuh.
2. Pada dr. Anindya Contoh, tekan **11:00** (hari ini).
3. Tekan **Lanjut**. Isi nama `Ratna Contohsari` dan HP `08000000001`.
4. Tekan **Lanjut**, lalu **Konfirmasi booking**. Status: Menunggu konfirmasi.

**2. Pendaftaran (tab B, peran Pendaftaran)**

5. Tekan **Setujui**. Lihat tab A: status berubah menjadi Terkonfirmasi.
6. Tekan **Daftarkan**, lalu **Pilih** pada Ratna Contohsari.
7. Kalau mau menunjukkan peringatan NIK ganda: **+ Pasien baru**, isi NIK `0000000000000001`, lalu **Batal** dan **Pilih** lagi.
8. Pilih cara bayar, tekan **Masukkan antrean**.

**3. Dokter (peran Dokter)**

9. Pada baris Ratna Contohsari, tekan **Panggil**. Tunjukkan alergi dan riwayat.
10. Isi catatan periksa. Di baris tambah obat di bawah daftar resep, tekan **Tambah** (Paracetamol, 3 x sehari). Pilih Loratadin (aturan pakai berubah menjadi 1 x sehari), tekan **Tambah** lagi.
11. Tekan **Simpan dan kirim ke apotek**.

**4. Apotek (peran Apotek)**

12. Tunjukkan peringatan alergi dan stok Loratadin yang menipis.
13. Pada kartu Ratna Contohsari, tekan **Siapkan obat**, lalu **Serahkan obat**.

**5. Manajemen (peran Manajemen)**

14. Tunjukkan jumlah pasien, pendapatan per unit, porsi penjamin, dan waktu tunggu (bulanan).
15. Tekan **Tahun**. Kalau perlu, tekan **Cetak laporan** (A4).

**6. LMS (peran Staf apotek)**

16. Tekan **Mulai belajar**, lalu **Kerjakan kuis**.
17. Jawaban benar: pilihan 1, 2, 3, 1. Tekan **Kirim jawaban**. Sertifikat muncul.
18. Ganti peran ke **Atasan (LMS)**: 2 dari 3 staf sudah selesai.

**7. Website tambahan dan Toko obat** (tab A, peran Pasien)

Di HP, halaman ada di tombol **Menu**. Blog dan Lowongan ada di footer dan di Beranda.

19. Tunjukkan **Layanan** (alur per layanan), **Promo**, dan **Tentang**. Harga, paket, artikel, dan lowongan adalah contoh.
20. **Toko obat**, tanpa resep: tekan **Tambah** pada Vitamin C, buka **Keranjang**, isi nama dan HP, tekan **Buat pesanan contoh**. Muncul nomor pesanan. Pembayaran hanya simulasi.
21. Obat keras tidak punya tombol keranjang. Buka **Tebus resep dokter**, pilih pasien contoh, pilih **Unggah resep (simulasi)** (atau resep dokter, setelah langkah 11 dan sebelum langkah 13), lalu **Kirim ke apoteker**. Status: Menunggu apoteker.
22. Di tab B (peran Apotek), bagian **Pesanan online** (paling atas), tekan **Setujui** atau isi alasan lalu **Tolak**. Lihat tab A di **Pesanan saya**: status berubah sendiri.

Kalau alergi pasien belum pernah ditanyakan (pasien baru dari Pendaftaran), pesanan dan penyerahan di loket ditolak sampai jawabannya dicatat di kartu.

Catatan: menyetujui pesanan dari resep dokter sudah menyelesaikan resep itu, jadi obatnya tidak diserahkan lagi di loket.

## Susunan kode

| Berkas | Isi |
|---|---|
| `src/lib/data.ts` | Data contoh. Nanti diganti API |
| `src/lib/logic.ts` | Aturan: booking, urutan status, NIK ganda, dashboard, kuis |
| `src/lib/content.ts` | Teks contoh halaman website, dan empat foto yang disetujui (`public/foto/`) |
| `src/lib/sura.ts` | Gambar maskot Sura |
| `src/lib/store.ts` | Simpan di browser dan sinkron antar tab |
| `src/app/theme.css` | Semua warna |
| `src/app/` | Layar |
