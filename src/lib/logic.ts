// All rules live here as pure functions: (state, input) -> new state. Errors are shown to the user as is.
import {
  BRANCHES, DEMO_TODAY, DEMO_TOMORROW, DOCTORS, FEES, HISTORY, MEDICINES, PASS_MARK, QUIZ, SLOT_TIMES, TAKEN_SLOTS,
  type Application, type Booking, type Order, type Patient, type Payer, type Row, type RxItem, type State, type Visit, type VisitStatus,
} from './data.ts';

const fail = (message: string): never => { throw new Error(message); };
const copy = (s: State): State => structuredClone(s);

export const doctor = (id: string) => DOCTORS.find((d) => d.id === id) ?? fail('Dokter tidak ditemukan.');
export const branchName = (id: string) => BRANCHES.find((b) => b.id === id)?.name ?? id;
export const medicine = (id: string) => MEDICINES.find((m) => m.id === id) ?? fail('Obat tidak ditemukan.');

export const slotDate = (b: Booking) => b.slotId.split('|')[1];

export function slots(s: State, doctorId: string) {
  return [DEMO_TODAY, DEMO_TOMORROW].flatMap((date) =>
    SLOT_TIMES.map((time) => {
      const id = `${doctorId}|${date}|${time}`;
      return { id, date, time, full: TAKEN_SLOTS.has(id) || s.bookings.some((b) => b.slotId === id) };
    }),
  );
}

export function age(dob: string, today = DEMO_TODAY) {
  return Number(today.slice(0, 4)) - Number(dob.slice(0, 4)) - (today.slice(5) < dob.slice(5) ? 1 : 0);
}

// Free slots across doctors, soonest first, optionally for one branch or one unit.
export function nextFree(s: State, filter: { branchId?: string; unit?: string } = {}, limit = 4) {
  return DOCTORS.filter((d) => (!filter.branchId || d.branchId === filter.branchId) && (!filter.unit || d.unit === filter.unit))
    .flatMap((doctor) => slots(s, doctor.id).filter((x) => !x.full).map((slot) => ({ ...slot, doctor })))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, limit);
}

// The doctors who can be seen soonest, each with their next free times.
export function nextByDoctor(s: State, filter: { branchId?: string; unit?: string } = {}, doctors = 3, times = 3) {
  const all = nextFree(s, filter, Infinity);
  return [...new Set(all.map((x) => x.doctor))].slice(0, doctors)
    .map((doctor) => ({ doctor, times: all.filter((x) => x.doctor === doctor).slice(0, times) }));
}

function contact(input: { name: string; phone: string }) {
  const name = input.name.trim();
  const phone = input.phone.replace(/[\s-]/g, '');
  if (name.length < 3) fail('Isi nama lengkap, minimal 3 huruf.');
  if (!/^0\d{8,13}$/.test(phone)) fail('Isi nomor HP yang diawali 0, 9 sampai 14 angka.');
  return { name, phone };
}

export function book(s: State, input: { slotId: string; name: string; phone: string }): { state: State; booking: Booking } {
  const doctorId = input.slotId.split('|')[0];
  const slot = slots(s, doctor(doctorId).id).find((x) => x.id === input.slotId) ?? fail('Jam tidak tersedia. Pilih jam lain.');
  if (slot.full) fail('Jam ini sudah terisi. Pilih jam lain.');
  const { name, phone } = contact(input);
  const state = copy(s);
  const booking: Booking = {
    no: `PSR-${String(state.bookings.length + 1).padStart(3, '0')}`,
    slotId: slot.id, doctorId, name, phone, status: 'Menunggu konfirmasi',
  };
  state.bookings.push(booking);
  return { state, booking };
}

export function approve(s: State, no: string): State {
  const state = copy(s);
  const b = state.bookings.find((x) => x.no === no) ?? fail('Booking tidak ditemukan.');
  if (b.status !== 'Menunggu konfirmasi') fail('Booking ini sudah disetujui.');
  b.status = 'Terkonfirmasi';
  return state;
}

export function searchPatients(s: State, query: string): Patient[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return s.patients.filter((p) => p.name.toLowerCase().includes(q) || p.nik.includes(q) || p.phone.includes(q));
}

export const duplicateNik = (s: State, nik: string) => s.patients.find((p) => p.nik === nik.trim());

export function addPatient(s: State, input: { nik: string; name: string; dob: string; phone: string }): { state: State; patient: Patient } {
  const nik = input.nik.trim();
  if (!/^0000\d{12}$/.test(nik)) fail('NIK contoh harus 16 angka dan diawali 0000.');
  const same = duplicateNik(s, nik);
  if (same) fail(`NIK sudah terdaftar atas nama ${same.name}. Pakai data pasien itu.`);
  if (input.name.trim().length < 3 || !input.dob || !input.phone.trim()) fail('Lengkapi nama, tanggal lahir, dan nomor HP.');
  const state = copy(s);
  const patient: Patient = {
    id: `p${state.patients.length + 1}`, nik, name: input.name.trim(), dob: input.dob, phone: input.phone.trim(),
    allergies: null, history: [],
  };
  state.patients.push(patient);
  return { state, patient };
}

export function register(
  s: State, input: { patientId: string; doctorId: string; payer: Payer; bookingNo?: string },
): { state: State; visit: Visit } {
  if (!s.patients.some((p) => p.id === input.patientId)) fail('Pilih pasien dulu.');
  doctor(input.doctorId);
  if (s.visits.some((v) => v.patientId === input.patientId && v.status !== 'Selesai')) fail('Pasien ini masih punya kunjungan yang belum selesai.');
  const state = copy(s);
  const visit: Visit = {
    id: `v${state.visits.length + 1}`, patientId: input.patientId, doctorId: input.doctorId, date: DEMO_TODAY,
    payer: input.payer, status: 'Terdaftar', priorWait: 0,
  };
  if (input.bookingNo) {
    const b = state.bookings.find((x) => x.no === input.bookingNo) ?? fail('Booking tidak ditemukan.');
    if (b.status !== 'Terkonfirmasi' || b.visitId) fail('Booking harus disetujui dan belum didaftarkan.');
    if (slotDate(b) !== DEMO_TODAY) fail('Booking ini bukan untuk hari ini. Daftarkan pada harinya.');
    b.visitId = visit.id;
  }
  state.visits.push(visit);
  return { state, visit };
}

const NEXT: Record<VisitStatus, VisitStatus | null> = {
  Terdaftar: 'Menunggu dokter', 'Menunggu dokter': 'Diperiksa', Diperiksa: 'Menunggu obat',
  'Menunggu obat': 'Selesai', Selesai: null,
};

// The only way to change a visit status, so no step can be skipped.
export function advance(s: State, visitId: string, to: VisitStatus, now = Date.now()): State {
  const state = copy(s);
  const v = state.visits.find((x) => x.id === visitId) ?? fail('Kunjungan tidak ditemukan.');
  if (NEXT[v.status] !== to) fail(`Status tidak bisa berubah dari "${v.status}" ke "${to}".`);
  if (to === 'Menunggu dokter') v.queuedAt = now;
  if (to === 'Diperiksa') v.wait = v.priorWait + Math.round((now - (v.queuedAt ?? now)) / 60000);
  v.status = to;
  return state;
}

export function prescribe(s: State, visitId: string, note: string, rx: RxItem[]): State {
  if (!note.trim()) fail('Isi catatan periksa dulu.');
  if (!rx.length) fail('Tambahkan minimal satu obat.');
  if (rx.some((r) => !Number.isInteger(r.qty) || r.qty < 1 || !r.rule.trim())) fail('Lengkapi jumlah dan aturan pakai tiap obat.');
  rx.forEach((r) => medicine(r.medId));
  const state = advance(s, visitId, 'Menunggu obat');
  Object.assign(state.visits.find((v) => v.id === visitId)!, { note: note.trim(), rx });
  return state;
}

// Names of the prescribed medicines that clash with a recorded allergy.
export const conflicting = (allergies: string[] | null, rx: RxItem[]) =>
  rx.map((r) => medicine(r.medId)).filter((m) => allergies?.includes(m.allergen)).map((m) => m.name);

export function allergyConflicts(s: State, visitId: string): string[] {
  const v = s.visits.find((x) => x.id === visitId);
  return conflicting(s.patients.find((p) => p.id === v?.patientId)?.allergies ?? null, v?.rx ?? []);
}

export function prepare(s: State, visitId: string): State {
  const state = copy(s);
  const v = state.visits.find((x) => x.id === visitId && x.status === 'Menunggu obat') ?? fail('Resep tidak ditemukan.');
  v.preparing = true;
  return state;
}

// Nobody may hand out or approve medicine before the allergy question has an answer. [] means "none".
function requireAllergyAnswer(s: State, patientId?: string) {
  if (s.patients.find((p) => p.id === patientId)?.allergies == null) fail('Tanyakan alergi pasien dulu.');
}

export function recordAllergies(s: State, patientId: string, list: string[]): State {
  const state = copy(s);
  const p = state.patients.find((x) => x.id === patientId) ?? fail('Pasien tidak ditemukan.');
  p.allergies = [...new Set(list.map((a) => a.trim()).filter(Boolean))];
  return state;
}

export function handOver(s: State, visitId: string, allergyChecked = false): State {
  const v = s.visits.find((x) => x.id === visitId) ?? fail('Resep tidak ditemukan.');
  if (!v.preparing) fail('Siapkan obat dulu.');
  requireAllergyAnswer(s, v.patientId);
  if (allergyConflicts(s, visitId).length && !allergyChecked) fail('Konfirmasi alergi dengan dokter dulu.');
  const state = advance(s, visitId, 'Selesai');
  for (const r of v.rx ?? []) {
    if ((state.stock[r.medId] ?? 0) < r.qty) fail(`Stok ${medicine(r.medId).name} tidak cukup. Tambah stok dulu.`);
    state.stock[r.medId] -= r.qty;
  }
  return state;
}

export function restock(s: State, medId: string, qty = 100): State {
  const state = copy(s);
  state.stock[medicine(medId).id] += qty;
  return state;
}

export type Period = 'month' | 'quarter' | 'semester' | 'year';
export const PERIOD_MONTHS: Record<Period, number> = { month: 1, quarter: 3, semester: 6, year: 12 };

// shortcut: the demo has data for 2026 only, so the year is not part of the filter; add it with real data.
export function dashboard(s: State, filter: { branchId: string; period: Period; index: number }) {
  const inFilter = (date: string, branchId: string) =>
    (filter.branchId === 'all' || branchId === filter.branchId) &&
    Math.floor((Number(date.slice(5, 7)) - 1) / PERIOD_MONTHS[filter.period]) === filter.index;

  const past = HISTORY.filter((r) => inFilter(r.date, r.branchId));
  const live = s.visits.filter((v) => inFilter(v.date, doctor(v.doctorId).branchId));
  const done: Row[] = live.filter((v) => v.status === 'Selesai').map((v) => {
    const d = doctor(v.doctorId);
    return {
      date: v.date, branchId: d.branchId, unit: d.unit, payer: v.payer, fee: FEES[d.unit], wait: v.wait ?? 0,
      medicine: (v.rx ?? []).reduce((sum, r) => sum + medicine(r.medId).price * r.qty, 0),
    };
  });

  const revenue: Record<string, number> = { 'Klinik Umum': 0, Gigi: 0, 'Penyakit Dalam': 0, Kulit: 0, Apotek: 0 };
  for (const r of [...past, ...done]) {
    revenue[r.unit] += r.fee;
    revenue.Apotek += r.medicine;
  }
  const payers: Record<Payer, number> = { Umum: 0, BPJS: 0, 'Asuransi/Perusahaan': 0 };
  for (const r of [...past, ...live]) payers[r.payer]++;
  const waits = [...past.map((r) => r.wait), ...live.flatMap((v) => (v.wait === undefined ? [] : [v.wait]))];

  return {
    patients: past.length + live.length,
    revenue,
    total: Object.values(revenue).reduce((a, b) => a + b, 0),
    payers,
    wait: waits.length ? Math.round((waits.reduce((a, b) => a + b, 0) / waits.length) * 10) / 10 : 0,
  };
}

// Whole percentages that add up to exactly 100 (largest remainder). All zero when there is nothing to share.
export function shares(counts: number[]): number[] {
  const total = counts.reduce((a, b) => a + b, 0);
  if (!total) return counts.map(() => 0);
  const out = counts.map((c) => Math.floor((c * 100) / total));
  const rest = (i: number) => (counts[i] * 100) % total;
  const order = counts.map((_, i) => i).sort((a, b) => rest(b) - rest(a));
  for (let i = 0, left = 100 - out.reduce((a, b) => a + b, 0); i < left; i++) out[order[i]]++;
  return out;
}

export function grade(answers: number[]) {
  const score = Math.round((QUIZ.filter((q, i) => answers[i] === q.answer).length / QUIZ.length) * 100);
  return { score, pass: score >= PASS_MARK };
}

export function submitQuiz(s: State, staffId: string, answers: number[]): State {
  const { score, pass } = grade(answers);
  if (!pass) return s;
  const state = copy(s);
  state.passed[staffId] = { score, date: DEMO_TODAY };
  return state;
}

// ---------- online pharmacy ----------
export const needsRx = (medId: string) => medicine(medId).cls === 'Obat keras';
// what the simulated "Unggah resep" sample image says
export const SAMPLE_RX = [{ medId: 'omep', qty: 10 }, { medId: 'lora', qty: 5 }];

export function setCart(s: State, medId: string, qty: number): State {
  if (needsRx(medId)) fail('Obat ini perlu resep dokter.');
  if (!Number.isInteger(qty) || qty < 0) fail('Jumlah harus angka bulat.');
  const state = copy(s);
  if (qty) state.cart[medId] = qty;
  else delete state.cart[medId];
  return state;
}

function checkItems(items: Order['items']) {
  if (!items.length) fail('Belum ada obat yang dipilih.');
  if (items.some((i) => !Number.isInteger(i.qty) || i.qty < 1)) fail('Jumlah tiap obat minimal 1.');
}
function takeStock(state: State, items: Order['items']) {
  for (const i of items) {
    if ((state.stock[i.medId] ?? 0) < i.qty) fail(`Stok ${medicine(i.medId).name} tidak cukup.`);
    state.stock[i.medId] -= i.qty;
  }
}
function checkDelivery(d: Order['delivery']) {
  if (d.type === 'Ambil' && !BRANCHES.some((b) => b.id === d.branchId)) fail('Pilih cabang pengambilan.');
  if (d.type === 'Antar' && d.address.trim().length < 10) fail('Isi alamat antar, minimal 10 huruf.');
}
const orderNo = (s: State) => `PSN-${String(s.orders.length + 1).padStart(3, '0')}`;

export function setDelivery(s: State, delivery: Order['delivery']): State {
  return { ...copy(s), delivery };
}

// The cart: non-prescription medicine only.
export function orderCart(s: State, input: { name: string; phone: string; delivery: Order['delivery'] }): { state: State; order: Order } {
  const items = Object.entries(s.cart).map(([medId, qty]) => ({ medId, qty }));
  checkItems(items);
  if (items.some((i) => needsRx(i.medId))) fail('Obat keras perlu resep dokter.');
  const who = contact(input);
  checkDelivery(input.delivery);
  const state = copy(s);
  takeStock(state, items);
  const order: Order = { no: orderNo(s), items, ...who, delivery: input.delivery, status: 'Diterima' };
  state.orders.push(order);
  state.cart = {};
  return { state, order };
}

// A prescription order waits for the pharmacist.
export function orderRx(s: State, input: { patientId: string; rx: NonNullable<Order['rx']>; items: Order['items']; delivery: Order['delivery'] }): { state: State; order: Order } {
  const patient = s.patients.find((p) => p.id === input.patientId) ?? fail('Pilih pasien contoh dulu.');
  const items = input.items.filter((i) => i.qty !== 0);
  checkItems(items);
  const rx = input.rx;
  const prescribed = rx.source === 'Dokter'
    ? (s.visits.find((v) => v.id === rx.visitId && v.patientId === patient.id && v.status === 'Menunggu obat') ?? fail('Resep tidak ditemukan atau sudah diserahkan.')).rx ?? []
    : SAMPLE_RX;
  for (const i of items) {
    const max = prescribed.filter((r) => r.medId === i.medId).reduce((sum, r) => sum + r.qty, 0);
    if (i.qty > max) fail(`${medicine(i.medId).name} melebihi jumlah di resep (${max}).`);
  }
  const open = (o: Order) => o.status !== 'Ditolak' && o.patientId === patient.id
    && (rx.source === 'Dokter' ? o.rx?.source === 'Dokter' && o.rx.visitId === rx.visitId : o.status === 'Menunggu apoteker' && o.rx?.source === 'Unggah');
  if (s.orders.some(open)) fail('Resep ini sudah dipesan.');
  checkDelivery(input.delivery);
  const state = copy(s);
  const order: Order = { no: orderNo(s), items, name: patient.name, phone: patient.phone, patientId: patient.id, delivery: input.delivery, rx, status: 'Menunggu apoteker' };
  state.orders.push(order);
  return { state, order };
}

export const orderConflicts = (s: State, o: Order) =>
  conflicting(s.patients.find((p) => p.id === o.patientId)?.allergies ?? null, o.items.map((i) => ({ ...i, rule: '' })));

export function decideOrder(s: State, no: string, approve: boolean, reason = ''): State {
  const state = copy(s);
  const o = state.orders.find((x) => x.no === no) ?? fail('Pesanan tidak ditemukan.');
  if (o.status !== 'Menunggu apoteker') fail('Pesanan ini sudah diputuskan.');
  if (!approve) {
    if (!reason.trim()) fail('Tulis alasan penolakan.');
    Object.assign(o, { status: 'Ditolak', reason: reason.trim() });
    return state;
  }
  requireAllergyAnswer(s, o.patientId);
  const clash = orderConflicts(s, o);
  if (clash.length) fail(`${clash.join(', ')} bertentangan dengan alergi pasien.`);
  const visitId = o.rx?.source === 'Dokter' ? o.rx.visitId : undefined;
  if (visitId && !state.visits.some((v) => v.id === visitId && v.status === 'Menunggu obat')) fail('Resep ini sudah diserahkan di loket.');
  takeStock(state, o.items);
  o.status = 'Disetujui';
  // the medicine leaves through this order, so the counter does not hand it over again
  return visitId ? advance(state, visitId, 'Selesai') : state;
}

export function applyJob(s: State, input: Application): State {
  const who = contact(input);
  const state = copy(s);
  state.applications.push({ job: input.job, ...who });
  return state;
}
