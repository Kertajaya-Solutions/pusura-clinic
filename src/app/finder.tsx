'use client';
import Link from 'next/link';
import { useState } from 'react';
import { BRANCHES, DEMO_TODAY, UNITS } from '../lib/data.ts';
import { branchName, nextByDoctor } from '../lib/logic.ts';
import { useDemo } from '../lib/store.ts';

export const when = (date: string) => (date === DEMO_TODAY ? 'Hari ini' : 'Besok');
export const book = (slotId: string) => `/booking/?slot=${encodeURIComponent(slotId)}`;

// The soonest free times, filtered by branch and unit. Each time opens booking with that slot chosen.
export function Finder() {
  const state = useDemo();
  const [branchId, setBranch] = useState('');
  const [unit, setUnit] = useState('');
  const rows = nextByDoctor(state, { branchId, unit });

  return (
    <div className="finder">
      <h2>Jam kosong terdekat</h2>
      <div className="finder-filters">
        <label>Cabang
          <select value={branchId} onChange={(e) => setBranch(e.target.value)}>
            <option value="">Semua cabang</option>
            {BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>
        <label>Layanan
          <select value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option value="">Semua layanan</option>
            {UNITS.map((u) => <option key={u}>{u}</option>)}
          </select>
        </label>
      </div>
      <ul className="doctors" aria-live="polite">
        {rows.map(({ doctor, times }) => (
          <li key={doctor.id}>
            <p><strong>{doctor.name}</strong><small>{doctor.unit}, {branchName(doctor.branchId)}</small></p>
            <div className="doctor-times">
              {times.map((t) => (
                <Link key={t.id} className="time" href={book(t.id)} aria-label={`${doctor.name}, ${when(t.date)} ${t.time}`}>
                  <small>{when(t.date)}</small> <strong>{t.time}</strong>
                </Link>
              ))}
            </div>
          </li>
        ))}
        {!rows.length && <li><p>Tidak ada jam kosong untuk pilihan ini hari ini dan besok. Pilih cabang atau layanan lain.</p></li>}
      </ul>
      <Link className="finder-all" href="/jadwal/">Lihat jadwal semua dokter</Link>
    </div>
  );
}
