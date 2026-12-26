import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seed } from '../src/lib/data.ts';
import { advance, applyJob, decideOrder, handOver, orderCart, orderRx, prepare, prescribe, recordAllergies, register, SAMPLE_RX, setCart } from '../src/lib/logic.ts';

const pickup = { type: 'Ambil', branchId: 'yos' } as const;
const who = { name: 'Pembeli Contoh', phone: '08000000001' };

// Ratna (penicillin allergy) with a prescription waiting at the pharmacy
function prescribed(medId = 'omep', qty = 10) {
  const r = register(seed(), { patientId: 'p1', doctorId: 'd1', payer: 'Umum' });
  const open = advance(advance(r.state, r.visit.id, 'Menunggu dokter'), r.visit.id, 'Diperiksa');
  return { state: prescribe(open, r.visit.id, 'Kontrol.', [{ medId, qty, rule: 'x' }]), visitId: r.visit.id };
}
const order = (state: ReturnType<typeof seed>, visitId: string, medId = 'omep', qty = 10) =>
  orderRx(state, { patientId: 'p1', rx: { source: 'Dokter', visitId }, items: [{ medId, qty }], delivery: pickup });

test('prescription medicine cannot go into the cart or be ordered without a prescription', () => {
  assert.throws(() => setCart(seed(), 'amox', 1), /resep/);
  assert.throws(() => orderCart({ ...seed(), cart: { amox: 1 } }, { ...who, delivery: pickup }), /resep/);
});

test('a cart order takes stock, gets a number and empties the cart', () => {
  const { state, order } = orderCart(setCart(seed(), 'vitc', 2), { ...who, delivery: pickup });
  assert.deepEqual([order.no, order.status, state.stock.vitc, Object.keys(state.cart).length], ['PSN-001', 'Diterima', 118, 0]);
  assert.throws(() => orderCart(setCart(seed(), 'vitc', 999), { ...who, delivery: pickup }), /Stok/);
  assert.throws(() => orderCart(seed(), { ...who, delivery: pickup }), /Belum ada obat/);
  assert.throws(() => orderCart(setCart(seed(), 'vitc', 1), { ...who, delivery: { type: 'Antar', address: 'x' } }), /alamat/);
});

test('a prescription order is limited to the prescription and made once', () => {
  const { state, visitId } = prescribed();
  assert.throws(() => order(state, visitId, 'omep', 11), /melebihi/);
  assert.throws(() => order(state, visitId, 'amox', 1), /melebihi/);
  assert.throws(() => order(state, 'v2'), /tidak ditemukan/); // another patient's prescription
  const first = order(state, visitId);
  assert.equal(first.order.status, 'Menunggu apoteker');
  assert.equal(first.state.stock.omep, state.stock.omep);
  assert.throws(() => order(first.state, visitId), /sudah dipesan/);
});

test('approval takes stock once, finishes the visit, and cannot be repeated', () => {
  const { state, visitId } = prescribed();
  const done = decideOrder(order(state, visitId).state, 'PSN-001', true);
  assert.deepEqual([done.orders[0].status, done.stock.omep, done.visits.find((v) => v.id === visitId)?.status], ['Disetujui', state.stock.omep - 10, 'Selesai']);
  assert.throws(() => decideOrder(done, 'PSN-001', true), /sudah diputuskan/);
});

test('an allergy clash or short stock stops approval', () => {
  const clash = prescribed('amox');
  assert.throws(() => decideOrder(order(clash.state, clash.visitId, 'amox').state, 'PSN-001', true), /alergi/);
  const short = prescribed('lora', 30);
  assert.throws(() => decideOrder(order(short.state, short.visitId, 'lora', 30).state, 'PSN-001', true), /Stok/);
  const rejected = decideOrder(order(clash.state, clash.visitId, 'amox').state, 'PSN-001', false, 'Alergi');
  assert.equal(rejected.orders[0].status, 'Ditolak');
  assert.throws(() => decideOrder(order(clash.state, clash.visitId, 'amox').state, 'PSN-001', false), /alasan/);
});

test('an uploaded sample prescription waits for the pharmacist', () => {
  const { order: o } = orderRx(seed(), { patientId: 'p1', rx: { source: 'Unggah' }, items: SAMPLE_RX, delivery: pickup });
  assert.equal(o.status, 'Menunggu apoteker');
});

test('a job application keeps sample contact data only', () => {
  assert.equal(applyJob(seed(), { job: 'Perawat', ...who }).applications.length, 1);
  assert.throws(() => applyJob(seed(), { job: 'Perawat', name: 'A', phone: who.phone }), /nama/);
});

// ---------- unknown allergies ----------
const unasked = () => {
  const s = seed();
  s.patients[0].allergies = null;
  return s;
};
const upload = (s: ReturnType<typeof seed>) => orderRx(s, { patientId: 'p1', rx: { source: 'Unggah' }, items: [{ medId: 'omep', qty: 1 }], delivery: { type: 'Ambil', branchId: 'yos' } });

test('online approval is refused until the allergy question is answered', () => {
  const { state, order } = upload(unasked());
  assert.throws(() => decideOrder(state, order.no, true), /Tanyakan alergi pasien dulu/);
  assert.equal(decideOrder(recordAllergies(state, 'p1', []), order.no, true).orders[0].status, 'Disetujui');
  assert.equal(decideOrder(state, order.no, false, 'Resep tidak terbaca').orders[0].status, 'Ditolak');
});

test('an answer that clashes still blocks the online approval', () => {
  const s = unasked();
  s.visits.push({ ...s.visits[1], id: 'vx', patientId: 'p1', rx: [{ medId: 'amox', qty: 1, rule: 'x' }] });
  const { state, order } = orderRx(s, { patientId: 'p1', rx: { source: 'Dokter', visitId: 'vx' }, items: [{ medId: 'amox', qty: 1 }], delivery: { type: 'Ambil', branchId: 'yos' } });
  assert.throws(() => decideOrder(recordAllergies(state, 'p1', ['Penisilin']), order.no, true), /bertentangan dengan alergi/);
});

test('the counter refuses, allows and blocks the same way', () => {
  const s = seed();
  s.patients[2].allergies = null;
  s.visits[1].rx = [{ medId: 'ibu', qty: 1, rule: 'x' }];
  const ready = prepare(s, 'v2');
  assert.throws(() => handOver(ready, 'v2'), /Tanyakan alergi pasien dulu/);
  assert.equal(handOver(recordAllergies(ready, 'p3', []), 'v2').visits[1].status, 'Selesai');
  assert.throws(() => handOver(recordAllergies(ready, 'p3', ['OAINS']), 'v2'), /Konfirmasi alergi/);
});
