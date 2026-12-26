// Website copy. Everything invented for the demo is marked "Contoh" on screen.
export const PHOTOS = {
  rapat: { src: '/foto/rapat.jpg', width: 1280, height: 1128, alt: 'Rapat staf di sebuah ruangan: seorang pria menjelaskan di depan layar, peserta lain bekerja dengan laptop, logo Pusura di dinding.' },
  bedah: { src: '/foto/bedah.jpg', width: 680, height: 452, alt: 'Tim berbaju operasi hijau dan bermasker bekerja di ruang operasi.' },
  ambulans: { src: '/foto/ambulans.jpg', width: 680, height: 328, alt: 'Deretan ambulans putih terparkir di halaman klinik.' },
  anak: { src: '/foto/anak.jpg', width: 468, height: 240, alt: 'Petugas berjas putih memeriksa bayi yang berbaring di tempat tidur periksa, di dekat beberapa boneka.' },
};

export const PACKAGES = [
  { name: 'Paket periksa dasar', unit: 'Klinik Umum', tone: 'blue', price: 125000, items: ['Pemeriksaan dokter umum', 'Cek tekanan darah', 'Cek gula darah sewaktu'] },
  { name: 'Paket periksa gigi', unit: 'Gigi', tone: 'green', price: 250000, items: ['Pemeriksaan gigi dan mulut', 'Pembersihan karang gigi'] },
  { name: 'Paket periksa penyakit dalam', unit: 'Penyakit Dalam', tone: 'orange', price: 350000, items: ['Konsultasi dokter spesialis penyakit dalam', 'Cek tekanan darah', 'Cek gula darah puasa'] },
];

export const ARTICLES = [
  { slug: 'musim-kemarau', tone: 'orange', unit: 'Klinik Umum', title: 'Menjaga badan saat musim kemarau', summary: 'Udara panas dan berdebu. Kebiasaan kecil membantu badan tetap nyaman.',
    lead: 'Saat kemarau, udara terasa panas dan debu mudah beterbangan. Badan lebih cepat kehilangan cairan.',
    parts: [
      ['Cukup minum', ['Minum air putih secara teratur, jangan menunggu haus. Bawa botol minum saat bepergian.']],
      ['Saat di luar ruangan', ['Gunakan pelindung saat di luar ruangan, misalnya topi, payung, atau masker saat udara berdebu.', 'Cuci tangan sebelum makan dan jaga makanan tetap tertutup.']],
      ['Kapan ke dokter', ['Jika keluhan tidak membaik atau Anda khawatir, periksakan diri ke dokter.']],
    ] as [string, string[]][] },
  { slug: 'pelajar-dan-rokok', tone: 'green', unit: 'Klinik Umum', title: 'Pelajar dan rokok', summary: 'Cara mengajak anak dan remaja bicara tentang rokok tanpa menghakimi.',
    lead: 'Banyak remaja mencoba rokok karena ingin diterima teman. Ajakan bicara yang tenang lebih didengar daripada amarah.',
    parts: [
      ['Mulai dengan mendengar', ['Tanyakan apa yang mereka lihat dan rasakan. Dengarkan sampai selesai sebelum memberi pendapat.']],
      ['Dari rumah', ['Beri contoh di rumah. Rumah tanpa asap rokok melindungi seluruh keluarga.']],
      ['Bila ingin berhenti', ['Jika sudah terlanjur dan ingin berhenti, ajak berkonsultasi dengan dokter.']],
    ] as [string, string[]][] },
  { slug: 'kesehatan-jiwa', tone: 'pink', unit: 'Klinik Umum', title: 'Kesehatan jiwa juga kesehatan', summary: 'Mengenali kapan perlu bercerita dan mencari bantuan.',
    lead: 'Rasa sedih, cemas, atau lelah bisa dialami siapa saja. Bercerita kepada orang yang dipercaya adalah langkah yang wajar.',
    parts: [
      ['Tanda yang perlu diperhatikan', ['Perhatikan perubahan yang berlangsung lama, misalnya sulit tidur, tidak berminat pada hal yang biasa disukai, atau menarik diri.']],
      ['Mencari bantuan', ['Dokter dapat membantu menilai keluhan dan mengarahkan ke tenaga yang tepat.']],
      ['Bila keadaan mendesak', ['Jika ada pikiran untuk menyakiti diri, segera minta bantuan orang terdekat dan datang ke fasilitas kesehatan.']],
    ] as [string, string[]][] },
];

export const PROCEDURES = [
  { id: 'rawat-jalan', name: 'Rawat jalan', steps: [
    ['Booking atau datang langsung', 'Pilih dokter dan jam di website, atau ambil antrean di loket.'],
    ['Daftar di loket', 'Tunjukkan kartu identitas dan kartu penjamin bila ada.'],
    ['Periksa', 'Tunggu nama dipanggil, lalu temui dokter.'],
    ['Ambil obat dan selesaikan administrasi', 'Serahkan atau tunggu resep di apotek.'],
  ] },
  { id: 'igd', name: 'IGD', steps: [
    ['Langsung datang ke klinik', 'Jangan menunggu booking. Bawa pendamping bila bisa.'],
    ['Penilaian awal', 'Petugas menilai kondisi dan mendahulukan yang paling gawat.'],
    ['Tindakan', 'Dokter memeriksa dan memberi penanganan.'],
    ['Pendaftaran menyusul', 'Keluarga atau pendamping mengurus data pasien.'],
  ] },
  { id: 'farmasi', name: 'Farmasi', steps: [
    ['Serahkan resep', 'Resep dari dokter Pusura masuk ke apotek.'],
    ['Pemeriksaan apoteker', 'Apoteker memeriksa obat, jumlah, dan alergi.'],
    ['Terima obat', 'Cocokkan nama dan tanggal lahir, lalu dengarkan aturan pakai.'],
  ] },
  { id: 'hemodialisa', name: 'Hemodialisa', steps: [
    ['Rujukan dan jadwal', 'Bawa surat rujukan dan hasil pemeriksaan, lalu sepakati jadwal.'],
    ['Pemeriksaan sebelum tindakan', 'Petugas memeriksa berat badan dan tekanan darah.'],
    ['Tindakan cuci darah', 'Berlangsung di bawah pengawasan petugas.'],
    ['Pemeriksaan sesudah tindakan', 'Petugas memeriksa kondisi dan mencatat jadwal berikutnya.'],
  ] },
  { id: 'icu', name: 'ICU', steps: [
    ['Keputusan dokter', 'Dokter menentukan pasien memerlukan perawatan intensif.'],
    ['Penjelasan kepada keluarga', 'Keluarga menerima penjelasan dan memberi persetujuan.'],
    ['Perawatan intensif', 'Kondisi pasien dipantau terus-menerus.'],
    ['Pindah ruang', 'Saat kondisi stabil, pasien dipindahkan ke ruang perawatan.'],
  ] },
];

export const JOBS = [
  { title: 'Perawat', place: 'Surabaya', text: 'Lulusan keperawatan dengan STR yang masih berlaku.' },
  { title: 'Tenaga teknis kefarmasian', place: 'Surabaya', text: 'Teliti dan terbiasa melayani resep.' },
  { title: 'Petugas pendaftaran', place: 'Surabaya', text: 'Ramah, rapi, dan lancar memakai komputer.' },
];

export const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;
