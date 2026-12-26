// Sample data only. All people are fictional. A real API can replace this module later.

export const DEMO_TODAY = '2026-12-29'; // fixed so "Reset demo" always returns the same state
export const DEMO_TOMORROW = '2026-12-30';

export type Payer = 'Umum' | 'BPJS' | 'Asuransi/Perusahaan';
export const PAYERS: Payer[] = ['Umum', 'BPJS', 'Asuransi/Perusahaan'];

export type VisitStatus = 'Terdaftar' | 'Menunggu dokter' | 'Diperiksa' | 'Menunggu obat' | 'Selesai';
// allergies: null means nobody has asked yet, [] means asked and none.
export type Patient = {
  id: string; nik: string; name: string; dob: string; phone: string;
  allergies: string[] | null; history: { date: string; note: string }[];
};
export type Booking = {
  no: string; slotId: string; doctorId: string; name: string; phone: string;
  status: 'Menunggu konfirmasi' | 'Terkonfirmasi'; visitId?: string;
};
export type RxItem = { medId: string; qty: number; rule: string };
export type Visit = {
  id: string; patientId: string; doctorId: string; date: string; payer: Payer; status: VisitStatus;
  queuedAt?: number; priorWait: number; wait?: number; note?: string; rx?: RxItem[]; preparing?: boolean;
};
export type State = {
  patients: Patient[]; bookings: Booking[]; visits: Visit[];
  stock: Record<string, number>; passed: Record<string, { score: number; date: string }>;
  cart: Record<string, number>; orders: Order[]; applications: Application[];
  delivery?: Order['delivery']; // how the buyer last chose to receive an order
};

export const BRANCHES = [
  { id: 'yos', name: 'Yos Sudarso', address: 'Jl. Yos Sudarso 9A, Surabaya' },
  { id: 'sungkono', name: 'Mayjend Sungkono', address: 'Jl. Mayjend Sungkono 64, Surabaya' },
  { id: 'rungkut', name: 'Rungkut', address: 'Rungkut Asri Tengah 2, Surabaya' },
  { id: 'balongsari', name: 'Balongsari', address: 'Balongsari Tama B/8-9, Surabaya' },
  { id: 'candi', name: 'Candi', address: 'Jl. Raya Candi 49, Sidoarjo' },
];

export const UNITS = ['Klinik Umum', 'Gigi', 'Penyakit Dalam', 'Kulit'] as const;
export const FEES: Record<string, number> = { 'Klinik Umum': 75000, Gigi: 150000, 'Penyakit Dalam': 200000, Kulit: 175000 };

// name, text, icon, has a doctor schedule
export const SERVICES = [
  ['Klinik Umum', 'Pemeriksaan dokter umum', 'stethoscope', true],
  ['Gigi', 'Perawatan gigi dan mulut', 'tooth', true],
  ['Penyakit Dalam', 'Konsultasi dokter spesialis', 'heart', true],
  ['Kulit', 'Keluhan kulit', 'drop', true],
  ['Apotek', 'Obat resep dokter', 'pill', false],
  ['Laboratorium', 'Pemeriksaan penunjang', 'flask', false],
] as const;

export const DOCTORS = [
  { id: 'd1', name: 'dr. Anindya Contoh', unit: 'Klinik Umum', branchId: 'yos' },
  { id: 'd2', name: 'drg. Bagas Sampel', unit: 'Gigi', branchId: 'yos' },
  { id: 'd3', name: 'dr. Citra Misal, Sp.PD', unit: 'Penyakit Dalam', branchId: 'yos' },
  { id: 'd4', name: 'dr. Dimas Peraga', unit: 'Klinik Umum', branchId: 'sungkono' },
  { id: 'd5', name: 'dr. Elok Contoh, Sp.DV', unit: 'Kulit', branchId: 'sungkono' },
  { id: 'd6', name: 'dr. Fajar Sampel', unit: 'Klinik Umum', branchId: 'rungkut' },
  { id: 'd7', name: 'drg. Gita Misal', unit: 'Gigi', branchId: 'balongsari' },
  { id: 'd8', name: 'dr. Hadi Peraga', unit: 'Klinik Umum', branchId: 'candi' },
];

export const SLOT_TIMES = ['09:00', '10:00', '11:00', '16:00'];
// Slots already taken before the demo starts. Today each doctor keeps two free times, so the soonest
// doctors start at different hours (d2 09:00, d4 10:00, d1 11:00 for the presenter script).
const FREE_TODAY: Record<string, string[]> = { d2: ['09:00', '16:00'], d4: ['10:00', '11:00'] };
export const TAKEN_SLOTS = new Set(
  DOCTORS.flatMap((d, i) => [
    ...SLOT_TIMES.filter((t) => !(FREE_TODAY[d.id] ?? ['11:00', '16:00']).includes(t)).map((t) => `${d.id}|${DEMO_TODAY}|${t}`),
    `${d.id}|${DEMO_TOMORROW}|${SLOT_TIMES[(i + 2) % 4]}`,
  ]),
);

// Classes and prices are samples (Contoh). 'Obat keras' can only be sold against a prescription.
export const MEDICINES = [
  { id: 'para', cls: 'Obat bebas', rule: '3 x sehari sesudah makan', name: 'Paracetamol 500 mg', price: 1000, min: 100, allergen: '' },
  { id: 'amox', cls: 'Obat keras', rule: '3 x sehari, dihabiskan', name: 'Amoksisilin 500 mg', price: 2500, min: 80, allergen: 'Penisilin' },
  { id: 'lora', cls: 'Obat keras', rule: '1 x sehari', name: 'Loratadin 10 mg', price: 2000, min: 50, allergen: '' },
  { id: 'omep', cls: 'Obat keras', rule: '1 x sehari sebelum makan', name: 'Omeprazol 20 mg', price: 3000, min: 60, allergen: '' },
  { id: 'ibu', cls: 'Obat keras', rule: '3 x sehari sesudah makan', name: 'Ibuprofen 400 mg', price: 1500, min: 60, allergen: 'OAINS' },
  { id: 'ors', cls: 'Obat bebas', rule: 'Setiap selesai buang air besar', name: 'Oralit sachet', price: 1500, min: 40, allergen: '' },
  { id: 'vitc', cls: 'Obat bebas', rule: 'Baca aturan pakai pada kemasan', name: 'Vitamin C 500 mg', price: 1500, min: 40, allergen: '' },
  { id: 'anta', cls: 'Obat bebas', rule: 'Baca aturan pakai pada kemasan', name: 'Antasida tablet kunyah', price: 800, min: 40, allergen: '' },
];

export const STAFF = [
  { id: 's1', name: 'Dewi Contoh', branch: 'Yos Sudarso' }, // the LMS demo learner
  { id: 's2', name: 'Eko Sampel', branch: 'Yos Sudarso' },
  { id: 's3', name: 'Fitri Misal', branch: 'Candi' },
];

export const MODULES = [
  { title: 'Menerima dan memeriksa resep (Contoh)', open: true },
  { title: 'Menyimpan obat dengan aman (Contoh)', open: false },
  { title: 'Penyegaran: melayani pasien di loket (Contoh)', open: false },
];

export const LESSON = [
  'Sebelum menyiapkan obat, cocokkan nama dan tanggal lahir pasien dengan resep.',
  'Baca daftar alergi pasien. Jika ada obat yang bertentangan dengan alergi, jangan serahkan. Hubungi dokter penulis resep.',
  'Periksa nama obat, kekuatan, jumlah, dan aturan pakai. Jika tulisan atau isinya meragukan, tanyakan kepada dokter.',
  'Saat menyerahkan obat, jelaskan aturan pakai dan minta pasien mengulanginya.',
];

export const PASS_MARK = 75;
export const QUIZ = [
  { q: 'Apa yang dicocokkan sebelum menyiapkan obat?', options: ['Nama dan tanggal lahir pasien', 'Warna kemasan', 'Nomor antrean saja'], answer: 0 },
  { q: 'Resep berisi obat yang bertentangan dengan alergi pasien. Apa yang dilakukan?', options: ['Tetap serahkan', 'Hubungi dokter penulis resep', 'Ganti obat sendiri'], answer: 1 },
  { q: 'Aturan pakai di resep meragukan. Apa langkahnya?', options: ['Menebak dari kebiasaan', 'Tanya pasien', 'Tanyakan kepada dokter'], answer: 2 },
  { q: 'Apa yang dilakukan saat menyerahkan obat?', options: ['Jelaskan aturan pakai dan minta pasien mengulang', 'Cukup serahkan kantongnya', 'Minta pasien mencari info sendiri'], answer: 0 },
];

export function seed(): State {
  const patient = (n: number, name: string, dob: string, allergies: string[] = [], history: Patient['history'] = []): Patient => ({
    id: `p${n}`, nik: `000000000000000${n}`, name, dob, phone: `0800000000${n}`, allergies, history,
  });
  return {
    patients: [
      patient(1, 'Ratna Contohsari', '1988-03-14', ['Penisilin'], [
        { date: '2026-09-02', note: 'Demam dan batuk. Diberi paracetamol. Membaik.' },
        { date: '2026-05-18', note: 'Gatal di lengan setelah minum antibiotik. Dicatat alergi penisilin.' },
      ]),
      patient(2, 'Surya Sampel', '1975-11-02'),
      patient(3, 'Tari Misal', '1995-07-21', ['OAINS']),
    ],
    bookings: [],
    visits: [
      { id: 'v1', patientId: 'p2', doctorId: 'd1', date: DEMO_TODAY, payer: 'BPJS', status: 'Menunggu dokter', priorWait: 12 },
      { id: 'v2', patientId: 'p3', doctorId: 'd3', date: DEMO_TODAY, payer: 'Umum', status: 'Menunggu obat', priorWait: 18, wait: 18,
        note: 'Nyeri ulu hati.', rx: [{ medId: 'omep', qty: 10, rule: '1 x sehari sebelum makan' }] },
    ],
    stock: { para: 480, amox: 160, lora: 24, omep: 140, ibu: 90, ors: 75, vitc: 120, anta: 90 },
    cart: {}, orders: [], applications: [],
    passed: { s2: { score: 100, date: '2026-12-15' } },
  };
}

// An online pharmacy order. With `rx` it waits for the pharmacist; without, it is accepted at once.
export type Order = {
  no: string; items: { medId: string; qty: number }[]; name: string; phone: string; patientId?: string;
  delivery: { type: 'Ambil'; branchId: string } | { type: 'Antar'; address: string };
  rx?: { source: 'Dokter'; visitId: string } | { source: 'Unggah' };
  status: 'Diterima' | 'Menunggu apoteker' | 'Disetujui' | 'Ditolak'; reason?: string;
};
export type Application = { job: string; name: string; phone: string };

export type Row = { date: string; branchId: string; unit: string; payer: Payer; fee: number; medicine: number; wait: number };

// Generated past visits for the dashboard, with a fixed random seed.
function makeHistory(): Row[] {
  let s = 2026;
  const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  const pick = <T,>(items: readonly T[], weights: number[]) => {
    let r = rnd() * weights.reduce((a, b) => a + b, 0);
    return items[weights.findIndex((w) => (r -= w) < 0)] ?? items[0];
  };
  const rows: Row[] = [];
  for (let day = Date.UTC(2026, 0, 1); day < Date.parse(DEMO_TODAY); day += 86400000) {
    const date = new Date(day).toISOString().slice(0, 10);
    BRANCHES.forEach((b, i) => {
      for (let n = 2 + Math.floor(rnd() * (6 - i)); n > 0; n--) {
        const unit = pick(UNITS, [60, 18, 12, 10]);
        rows.push({
          date, branchId: b.id, unit, payer: pick(PAYERS, [35, 40, 25]), fee: FEES[unit],
          medicine: 10000 + Math.floor(rnd() * 80) * 1000, wait: 8 + Math.floor(rnd() * 28),
        });
      }
    });
  }
  return rows;
}
export const HISTORY = makeHistory();
