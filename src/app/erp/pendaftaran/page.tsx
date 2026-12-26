'use client';
import { useState, type FormEvent } from 'react';
import { Icon } from '../../icons.tsx';
import { DEMO_TODAY, DOCTORS, PAYERS, type Booking, type Payer } from '../../../lib/data.ts';
import { addPatient, advance, approve, branchName, doctor, duplicateNik, register, searchPatients, slotDate } from '../../../lib/logic.ts';
import { useArrivals, useDemo } from '../../../lib/store.ts';
import { Alert, Badge, Status, birthDate, day, useAction } from '../../ui.tsx';

const EMPTY = { nik: '', name: '', dob: '', phone: '' };

export default function Pendaftaran() {
  const state = useDemo();
  const { run, message } = useAction();
  const [query, setQuery] = useState('');
  const [patientId, setPatientId] = useState('');
  const [bookingNo, setBookingNo] = useState('');
  const [doctorId, setDoctorId] = useState('d1');
  const [payer, setPayer] = useState<Payer>('Umum');
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [done, setDone] = useState('');

  const patient = state.patients.find((p) => p.id === patientId);
  const booking = state.bookings.find((b) => b.no === bookingNo && !b.visitId);
  const results = searchPatients(state, query);
  const open = state.bookings.filter((b) => !b.visitId);
  const arrived = useArrivals(open.map((b) => b.no));
  const duplicate = form && duplicateNik(state, form.nik);
  const today = state.visits.filter((v) => v.date === DEMO_TODAY);

  function pickBooking(b: Booking) {
    setBookingNo(b.no);
    setDoctorId(b.doctorId);
    setPatientId('');
    setQuery(b.phone);
    setForm(null);
    setDone('');
  }

  function savePatient(e: FormEvent) {
    e.preventDefault();
    let id = '';
    if (run((s) => { const r = addPatient(s, form!); id = r.patient.id; return r.state; })) {
      setPatientId(id);
      setForm(null);
    }
  }

  function queue() {
    const ok = run((s) => {
      const r = register(s, { patientId, doctorId, payer, bookingNo: booking?.no });
      return advance(r.state, r.visit.id, 'Menunggu dokter');
    });
    if (ok) {
      setDone(`${patient!.name} masuk antrean ${doctor(doctorId).name}.`);
      setPatientId(''); setBookingNo(''); setQuery(''); setPayer('Umum');
    }
  }

  const needsApproval = open.find((b) => b.status === 'Menunggu konfirmasi');
  const needsRegistration = open.find((b) => b.status === 'Terkonfirmasi' && slotDate(b) === DEMO_TODAY);

  return (
    <>
      <h1>Pendaftaran</h1>
      {message}
      {done && <Alert tone="ok" live="status">{done}</Alert>}
      <div className="split">
        <div>
          <section className="card">
            <h2>Booking website</h2>
            {!open.length && <p className="muted">Belum ada booking baru.</p>}
            <ul className="list">
              {open.map((b) => (
                <li key={b.no} className={arrived.has(b.no) ? 'arrived' : undefined}>
                  <div className="row between"><strong>{b.no} · {b.name}</strong><Status value={b.status} /></div>
                  <p className="muted">{doctor(b.doctorId).name}, {day(slotDate(b))} {b.slotId.split('|')[2]}</p>
                  {b.status === 'Menunggu konfirmasi' ? (
                    <button className={!patient && !form && b === needsApproval ? 'primary' : ''} onClick={() => run((s) => approve(s, b.no))}>Setujui</button>
                  ) : slotDate(b) !== DEMO_TODAY ? (
                    <Badge icon="clock">Terjadwal {day(slotDate(b))}</Badge>
                  ) : (
                    <button className={!patient && !form && !needsApproval && b === needsRegistration && bookingNo !== b.no ? 'primary' : ''} onClick={() => pickBooking(b)}>
                      Daftarkan
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
          <section className="card">
            <h2>Antrean hari ini</h2>
            <ul className="list">
              {today.map((v) => (
                <li key={v.id}>
                  <div className="row between"><strong>{state.patients.find((p) => p.id === v.patientId)?.name}</strong><Status value={v.status} /></div>
                  <span className="muted">{doctor(v.doctorId).name} · {v.payer}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div>
          <section className="card">
            <h2>1. Cari pasien</h2>
            <label>NIK, nama, atau nomor HP
              <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setDone(''); }} autoComplete="off" />
            </label>
            <ul className="list">
              {results.map((p) => (
                <li key={p.id} className="row between">
                  <span><strong>{p.name}</strong><br /><span className="muted">NIK {p.nik} · lahir {birthDate(p.dob)} · {p.phone}</span></span>
                  <button aria-pressed={p.id === patientId} onClick={() => { setPatientId(p.id); setForm(null); }}>
                    {p.id === patientId ? <><Icon name="check" /> Dipilih</> : 'Pilih'}
                  </button>
                </li>
              ))}
            </ul>
            {query && !results.length && <p>Pasien tidak ditemukan. Daftarkan sebagai pasien baru.</p>}
            {!form && <button onClick={() => { setForm({ ...EMPTY, name: booking?.name ?? '', phone: booking?.phone ?? '' }); setPatientId(''); }}>+ Pasien baru</button>}
            {form && (
              <form onSubmit={savePatient} style={{ marginTop: 12 }}>
                <h3>Pasien baru</h3>
                <div className="grid">
                  <label>NIK (contoh, diawali 0000)<input required inputMode="numeric" pattern="0000[0-9]{12}" maxLength={16} value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value })} /></label>
                  <label>Nama<input required maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                  <label>Tanggal lahir<input required type="date" max={DEMO_TODAY} value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></label>
                  <label>Nomor HP<input required type="tel" maxLength={16} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
                </div>
                {duplicate && <Alert tone="warn" live="alert">NIK ini sudah terdaftar atas nama {duplicate.name}. Pilih pasien itu, jangan buat data ganda.</Alert>}
                <div className="row">
                  <button className="primary" disabled={!!duplicate}>Simpan pasien</button>
                  <button type="button" onClick={() => setForm(null)}>Batal</button>
                </div>
              </form>
            )}
          </section>

          <section className="card">
            <h2>2. Penjamin dan antrean</h2>
            {patient ? <p>Pasien: <strong>{patient.name}</strong>{booking && <> · booking {booking.no}</>}</p> : <p className="muted">Pilih pasien dulu.</p>}
            <fieldset>
              <legend>Cara bayar</legend>
              <div className="row">
                {PAYERS.map((p) => (
                  <label className="check" key={p}><input type="radio" name="payer" checked={payer === p} onChange={() => setPayer(p)} />{p}</label>
                ))}
              </div>
            </fieldset>
            <label>Dokter tujuan
              <select value={doctorId} disabled={!!booking} onChange={(e) => setDoctorId(e.target.value)}>
                {DOCTORS.map((d) => <option key={d.id} value={d.id}>{d.name} · {branchName(d.branchId)}</option>)}
              </select>
            </label>
            <button className={patient ? 'primary' : ''} disabled={!patient} onClick={queue}>Masukkan antrean</button>
          </section>
        </div>
      </div>
    </>
  );
}
