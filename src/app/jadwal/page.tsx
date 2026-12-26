'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BRANCHES, DEMO_TODAY, DOCTORS, UNITS } from '../../lib/data.ts';
import { branchName, nextFree, slots } from '../../lib/logic.ts';
import { useDemo } from '../../lib/store.ts';
import { book, when } from '../finder.tsx';
import { day } from '../ui.tsx';

export default function Jadwal() {
  const state = useDemo();
  const router = useRouter();
  const [branch, setBranch] = useState('');
  const [unit, setUnit] = useState('');
  // A service or branch card on the home page arrives with its filter in the address.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setBranch(query.get('branch') ?? '');
    setUnit(query.get('unit') ?? '');
  }, []);
  const doctors = DOCTORS.filter((d) => (!branch || d.branchId === branch) && (!unit || d.unit === unit));

  return (
    <>
      <h1 className="page-title">Jadwal dokter</h1>
      <div className="card grid">
        <label>Cabang
          <select value={branch} onChange={(e) => setBranch(e.target.value)}>
            <option value="">Semua cabang</option>
            {BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>
        <label>Spesialis
          <select value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option value="">Semua spesialis</option>
            {UNITS.map((u) => <option key={u}>{u}</option>)}
          </select>
        </label>
      </div>
      <p className="muted">Ketuk jam yang tersedia untuk booking.</p>
      {!doctors.length && <p className="card">Tidak ada dokter untuk pilihan ini. Ubah cabang atau spesialis.</p>}
      <div className="grid">
        {doctors.map((d) => (
          <section className="card" key={d.id}>
            <h2>{d.name}</h2>
            <p className="muted">{d.unit}, {branchName(d.branchId)}</p>
            {[...new Set(slots(state, d.id).map((s) => s.date))].map((date) => {
              const hours = slots(state, d.id).filter((s) => s.date === date);
              const full = hours.filter((s) => s.full);
              return (
                <div key={date}>
                  <h3>{date === DEMO_TODAY ? 'Hari ini' : 'Besok'}, {day(date)}</h3>
                  <div className="row">
                    {hours.filter((s) => !s.full).map((s) => (
                      <button key={s.id} onClick={() => router.push(`/booking/?slot=${encodeURIComponent(s.id)}`)}>{s.time}</button>
                    ))}
                  </div>
                  <p className="full-hours">{full.length > 0 && `Penuh: ${full.map((s) => s.time).join(', ')}`}</p>
                </div>
              );
            })}
          </section>
        ))}
      </div>
      <h2 className="matrix-title">Jadwal terdekat per cabang</h2>
      <table className="matrix">
        <thead>
          <tr>
            <th scope="col">Cabang</th>
            {UNITS.map((u) => <th key={u} scope="col">{u}</th>)}
          </tr>
        </thead>
        <tbody>
          {BRANCHES.map((b) => (
            <tr key={b.id}>
              <th scope="row">{b.name}<small>{b.address}</small></th>
              {UNITS.map((u) => {
                if (!DOCTORS.some((d) => d.branchId === b.id && d.unit === u)) {
                  return <td key={u} className="none"><span className="dash" aria-hidden="true" /><span className="visually-hidden">Tidak ada dokter</span></td>;
                }
                const next = nextFree(state, { branchId: b.id, unit: u }, 1)[0];
                return (
                  <td key={u}>
                    <span className="unit">{u}</span>
                    {next ? (
                      <Link className="slot" href={book(next.id)} aria-label={`${u}, ${b.name}, ${when(next.date)} ${next.time}`}>
                        <small>{when(next.date)}</small> <strong>{next.time}</strong>
                      </Link>
                    ) : <span className="muted">Penuh</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="also">Layanan lain: Apotek untuk obat resep dokter, dan Laboratorium untuk pemeriksaan penunjang.</p>
    </>
  );
}
