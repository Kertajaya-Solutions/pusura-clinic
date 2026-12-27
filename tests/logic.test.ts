import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEMO_TODAY, DEMO_TOMORROW, MEDICINES, QUIZ, TAKEN_SLOTS, seed } from '../src/lib/data.ts';
import {
  addPatient, advance, age, nextByDoctor, nextFree, allergyConflicts, approve, book, conflicting, dashboard, duplicateNik, grade, handOver, prepare, prescribe, register,
  shares, slots, submitQuiz,
} from '../src/lib/logic.ts';

const slotId = `d1|${DEMO_TODAY}|11:00`;
const who = { name: 'Ratna Contohsari', phone: '08000000001' };
const rx = [{ medId: 'para', qty: 10, rule: '3 x sehari' }];
const month = { branchId: 'all', period: 'month', index: 11 } as const;

function queued() {
  const booked = book(seed(), { slotId, ...who });
  const approved = approve(booked.state, booked.booking.no);
  const { state, visit } = register(approved, { patientId: 'p1', doctorId: 'd1', payer: 'Umum', bookingNo: booked.booking.no });
  return { state: advance(state, visit.id, 'Menunggu dokter', 0), id: visit.id };
}

function finished() {
  const { state, id } = queued();
  const examined = advance(state, id, 'Diperiksa', 10 * 60000);
  return handOver(prepare(prescribe(examined, id, 'Demam', rx), id), id);
}

test('a slot cannot be booked twice', () => {
  assert.equal(TAKEN_SLOTS.has(slotId), false);
  const { state } = book(seed(), { slotId, ...who });
  assert.equal(slots(state, 'd1').find((s) => s.id === slotId)?.full, true);
  assert.throws(() => book(state, { slotId, ...who }), /sudah terisi/);
  assert.throws(() => book(seed(), { slotId: [...TAKEN_SLOTS][0], ...who }), /sudah terisi/);
});

test('booking checks name, phone, and slot', () => {
  assert.throws(() => book(seed(), { slotId, name: 'A', phone: who.phone }), /nama/);
  assert.throws(() => book(seed(), { slotId, name: who.name, phone: '123' }), /nomor HP/);
  assert.throws(() => book(seed(), { slotId: 'd1|2000-01-01|09:00', ...who }), /tidak tersedia/);
});

test('visit status cannot be skipped', () => {
  const { state, id } = queued();
  assert.throws(() => advance(state, id, 'Menunggu obat'), /tidak bisa berubah/);
  assert.throws(() => advance(state, id, 'Selesai'), /tidak bisa berubah/);
  assert.throws(() => prescribe(state, id, 'Demam', rx), /tidak bisa berubah/);
  assert.throws(() => handOver(state, id), /Siapkan/);
  assert.equal(finished().visits.find((v) => v.id === id)?.status, 'Selesai');
});

test('a booking is registered only once and only after approval', () => {
  const booked = book(seed(), { slotId, ...who });
  const input = { patientId: 'p1', doctorId: 'd1', payer: 'Umum', bookingNo: booked.booking.no } as const;
  assert.throws(() => register(booked.state, input), /disetujui/);
  const first = register(approve(booked.state, booked.booking.no), input);
  assert.throws(() => register(first.state, input), /belum selesai/);
});

test('a booking for another day cannot enter today\'s queue', () => {
  const booked = book(seed(), { slotId: `d1|${DEMO_TOMORROW}|09:00`, ...who });
  const approved = approve(booked.state, booked.booking.no);
  assert.throws(() => register(approved, { patientId: 'p1', doctorId: 'd1', payer: 'Umum', bookingNo: booked.booking.no }), /bukan untuk hari ini/);
});

test('a new patient has not been asked about allergies', () => {
  const { patient, state } = addPatient(seed(), { nik: '0000000000000099', name: 'Orang Baru', dob: '1990-01-01', phone: '0800000099' });
  assert.equal(patient.allergies, null);
  assert.deepEqual(state.patients.find((p) => p.id === 'p2')?.allergies, []);
  assert.deepEqual(allergyConflicts(state, 'v1'), []);
});

test('a prescription that clashes with an allergy is named', () => {
  const rx = [{ medId: 'amox', qty: 1, rule: 'x' }, { medId: 'para', qty: 1, rule: 'x' }];
  assert.deepEqual(conflicting(['Penisilin'], rx), ['Amoksisilin 500 mg']);
  assert.deepEqual(conflicting(null, rx), []);
  assert.equal(MEDICINES.find((m) => m.id === 'lora')?.rule, '1 x sehari');
  assert.ok(MEDICINES.every((m) => m.rule));
});

test('allergy conflict needs confirmation before hand over', () => {
  const { state, id } = queued();
  const sent = prescribe(advance(state, id, 'Diperiksa'), id, 'Infeksi', [{ medId: 'amox', qty: 10, rule: '3 x sehari' }]);
  const ready = prepare(sent, id);
  assert.throws(() => handOver(ready, id), /alergi/);
  assert.equal(handOver(ready, id, true).stock.amox, seed().stock.amox - 10);
});

test('duplicate NIK is detected and rejected', () => {
  const input = { nik: '0000000000000001', name: 'Orang Lain', dob: '1990-01-01', phone: '0800000099' };
  assert.equal(duplicateNik(seed(), input.nik)?.name, 'Ratna Contohsari');
  assert.throws(() => addPatient(seed(), input), /sudah terdaftar/);
  assert.throws(() => addPatient(seed(), { ...input, nik: '3578000000000001' }), /0000/);
  assert.equal(addPatient(seed(), { ...input, nik: '0000000000000099' }).state.patients.length, 4);
});

test('dashboard totals include the demo visit', () => {
  const before = dashboard(seed(), month);
  const after = dashboard(finished(), month);
  assert.equal(after.patients, before.patients + 1);
  assert.equal(after.payers.Umum, before.payers.Umum + 1);
  assert.equal(after.revenue['Klinik Umum'], before.revenue['Klinik Umum'] + 75000);
  assert.equal(after.revenue.Apotek, before.revenue.Apotek + 10000);
  assert.equal(after.total, before.total + 85000);
});

test('dashboard periods and branches add up', () => {
  const at = (period: 'month' | 'quarter' | 'semester' | 'year', index: number, branchId = 'all') =>
    dashboard(seed(), { branchId, period, index }).patients;
  assert.equal(at('quarter', 3), at('month', 9) + at('month', 10) + at('month', 11));
  assert.equal(at('year', 0), at('semester', 0) + at('semester', 1));
  const branches = ['yos', 'sungkono', 'rungkut', 'balongsari', 'candi'];
  assert.equal(at('year', 0), branches.reduce((sum, b) => sum + at('year', 0, b), 0));
});

test('quiz pass and fail', () => {
  const right = QUIZ.map((q) => q.answer);
  const half = right.map((a, i) => (i < 2 ? a : (a + 1) % 3));
  assert.deepEqual(grade(right), { score: 100, pass: true });
  assert.deepEqual(grade([(right[0] + 1) % 3, ...right.slice(1)]), { score: 75, pass: true });
  assert.deepEqual(grade(half), { score: 50, pass: false });
  assert.equal(submitQuiz(seed(), 's1', half).passed.s1, undefined);
  assert.equal(submitQuiz(seed(), 's1', right).passed.s1.score, 100);
});

test('reset returns the same starting state every time', () => {
  const first = seed();
  first.stock.para = 0;
  first.patients[0].allergies!.push('X');
  finished();
  assert.deepEqual(seed(), seed());
  assert.equal(seed().stock.para, 480);
  assert.deepEqual(seed().patients[0].allergies, ['Penisilin']);
  assert.deepEqual(dashboard(seed(), month), dashboard(seed(), month));
});

test('age counts whole years on the demo date', () => {
  assert.equal(age('1988-03-14', '2026-12-29'), 38);
  assert.equal(age('1988-12-29', '2026-12-29'), 38);
  assert.equal(age('1988-12-30', '2026-12-29'), 37);
});

test('next free times are the soonest open slots and respect filters', () => {
  const first = nextFree(seed(), {}, 3);
  assert.equal(first.length, 3);
  assert.ok(first.every((x) => !TAKEN_SLOTS.has(x.id) && x.date === DEMO_TODAY));
  assert.ok(nextFree(seed(), { branchId: 'candi' }).every((x) => x.doctor.branchId === 'candi'));
  assert.ok(nextFree(seed(), { unit: 'Gigi' }).every((x) => x.doctor.unit === 'Gigi'));
  const { state } = book(seed(), { slotId: first[0].id, ...who });
  assert.notEqual(nextFree(state, {}, 1)[0].id, first[0].id);
});

test('the soonest doctors start at different hours and keep their own free times', () => {
  const rows = nextByDoctor(seed());
  assert.deepEqual(rows.map((r) => [r.doctor.id, r.times[0].time]), [['d2', '09:00'], ['d4', '10:00'], ['d1', '11:00']]);
  assert.ok(rows.every((r) => r.times.length === 3 && r.times.every((x) => x.doctor === r.doctor && !TAKEN_SLOTS.has(x.id))));
  assert.deepEqual(nextByDoctor(seed(), { branchId: 'candi' }).map((r) => r.doctor.id), ['d8']);
});

test('payer shares add up to exactly 100', () => {
  assert.deepEqual(shares([172, 201, 128]), [34, 40, 26]);
  assert.deepEqual(shares([1, 1, 1]), [34, 33, 33]);
  assert.deepEqual(shares([0, 3, 0]), [0, 100, 0]);
  assert.deepEqual(shares([0, 0, 0]), [0, 0, 0]);
});
