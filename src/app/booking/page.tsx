'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { BRANCHES, DOCTORS } from '../../lib/data.ts';
import { book, branchName, doctor, slots } from '../../lib/logic.ts';
import { useArrivals, useDemo, useEpoch } from '../../lib/store.ts';
import { SuraSays } from '../sura.tsx';
import { Status, day, useAction } from '../ui.tsx';

const LAST = 'pusura-last-booking';

export default function BookingPage() {
  const state = useDemo();
  const epoch = useEpoch();
  const { run, message } = useAction();
  const [step, setStep] = useState(1);
  const [branch, setBranch] = useState('yos');
  const [doctorId, setDoctorId] = useState('d1');
  const [slotId, setSlotId] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [no, setNo] = useState('');

  // Restore a slot picked on the schedule page, or this tab's last booking.
  useEffect(() => {
    const picked = new URLSearchParams(window.location.search).get('slot');
    const unit = new URLSearchParams(window.location.search).get('unit');
    const byUnit = DOCTORS.find((x) => x.unit === unit);
    if (byUnit) {
      setBranch(byUnit.branchId);
      setDoctorId(byUnit.id);
      return;
    }
    const d = DOCTORS.find((x) => x.id === picked?.split('|')[0]);
    if (picked && d) {
      setBranch(d.branchId);
      setDoctorId(d.id);
      setSlotId(picked);
      return;
    }
    const [savedEpoch, savedNo] = (sessionStorage.getItem(LAST) ?? '').split(':');
    if (savedEpoch === (localStorage.getItem('pusura-demo-epoch') ?? '0')) setNo(savedNo);
  }, []);

  const booking = state.bookings.find((b) => b.no === no);
  const changed = useArrivals(state.bookings.map((b) => `${b.no}:${b.status}`));
  const slot = slots(state, doctorId).find((s) => s.id === slotId);
  const summary = slot && `${doctor(doctorId).name}, ${branchName(branch)}, ${day(slot.date)} pukul ${slot.time}`;

  if (booking) {
    const [, date, time] = booking.slotId.split('|');
    const d = doctor(booking.doctorId);
    return (
      <section className="card booked" aria-live="polite">
        <div>
        <h1>Booking tercatat</h1>
        <SuraSays pose="cheer">Booking tersimpan. Berani periksa.</SuraSays>
        <p>Nomor booking</p>
        <p className="stat">{booking.no}</p>
        <p className={changed.has(`${booking.no}:${booking.status}`) ? 'arrived' : undefined}><Status value={booking.status} /></p>
        <p>{booking.name} · {d.name}, {branchName(d.branchId)}<br />{day(date)} pukul {time}</p>
        <p className="muted">
          {booking.status === 'Terkonfirmasi' ? 'Silakan datang 10 menit lebih awal.' : 'Petugas akan memeriksa jadwal. Status di layar ini berubah sendiri.'}
        </p>
        <button onClick={() => { sessionStorage.removeItem(LAST); setNo(''); setStep(1); setSlotId(''); setName(''); setPhone(''); history.replaceState(null, '', '/booking/'); }}>
          Buat booking lain
        </button>
        </div>
        <div className="tone-green visit-info">
          <h2>Datang ke cabang {branchName(d.branchId)}</h2>
          <p className="big">{BRANCHES.find((b) => b.id === d.branchId)!.address}</p>
          <h3>Yang perlu dibawa</h3>
          <ul>
            <li>Kartu identitas</li>
            <li>Kartu penjamin, bila ada</li>
          </ul>
        </div>
      </section>
    );
  }

  function next(e: FormEvent) {
    e.preventDefault();
    if (step < 3) return setStep(step + 1);
    let created = '';
    if (run((s) => { const r = book(s, { slotId, name, phone }); created = r.booking.no; return r.state; })) {
      sessionStorage.setItem(LAST, `${epoch}:${created}`);
      history.replaceState(null, '', '/booking/');
      setNo(created);
    }
  }

  return (
    <form className="card" onSubmit={next} style={{ maxWidth: 560, margin: '0 auto' }}>
      <h1>Booking dokter</h1>
      <p className="muted">Langkah {step} dari 3: {['Pilih jadwal', 'Isi data', 'Konfirmasi'][step - 1]}</p>
      <SuraSays pose="wait" size={72}>Pelan-pelan saja. Tiga langkah, lalu selesai.</SuraSays>
      {message}
      {step === 1 && (
        <>
          <label>Cabang
            <select value={branch} onChange={(e) => { setBranch(e.target.value); setDoctorId(DOCTORS.find((d) => d.branchId === e.target.value)!.id); setSlotId(''); }}>
              {BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>
          <label>Dokter
            <select value={doctorId} onChange={(e) => { setDoctorId(e.target.value); setSlotId(''); }}>
              {DOCTORS.filter((d) => d.branchId === branch).map((d) => <option key={d.id} value={d.id}>{d.name} · {d.unit}</option>)}
            </select>
          </label>
          <label>Jam
            <select required value={slot && !slot.full ? slotId : ''} onChange={(e) => setSlotId(e.target.value)}>
              <option value="">Pilih jam</option>
              {slots(state, doctorId).map((s) => (
                <option key={s.id} value={s.id} disabled={s.full}>{day(s.date)}, {s.time}{s.full ? ' (penuh)' : ''}</option>
              ))}
            </select>
          </label>
        </>
      )}
      {step === 2 && (
        <>
          <label>Nama lengkap<input maxLength={60} required minLength={3} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>Nomor HP<input maxLength={16} required type="tel" inputMode="numeric" autoComplete="off" pattern="0[0-9]{8,13}" title="Diawali 0, 9 sampai 14 angka" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
          <p className="muted">Demo: pakai nama dan nomor contoh. NIK diminta saat Anda datang.</p>
        </>
      )}
      {step === 3 && <p>{summary}<br />{name} · {phone}</p>}
      <div className="row between">
        {step > 1 ? <button type="button" onClick={() => setStep(step - 1)}>Kembali</button> : <span />}
        <button className="primary">{step === 3 ? 'Konfirmasi booking' : 'Lanjut'}</button>
      </div>
    </form>
  );
}
