'use client';
import { useState } from 'react';
import { Icon } from '../../icons.tsx';
import { MEDICINES, type Visit } from '../../../lib/data.ts';
import { allergyConflicts, handOver, medicine, prepare, restock } from '../../../lib/logic.ts';
import { useDemo } from '../../../lib/store.ts';
import { Alert, Allergies, Badge, birthDate, useAction } from '../../ui.tsx';
import { AskAllergy } from './ask.tsx';
import { OnlineOrders } from './online.tsx';

export default function Apotek() {
  const state = useDemo();
  const { run, message } = useAction();
  const [checked, setChecked] = useState<string[]>([]);
  const incoming = state.visits.filter((v) => v.status === 'Menunggu obat');
  const handed = state.visits.filter((v) => v.status === 'Selesai');
  const patient = (v: Visit) => state.patients.find((p) => p.id === v.patientId)!;

  return (
    <>
      <h1>Apotek</h1>
      {message}
      <OnlineOrders />
      <div className="split">
        <section>
          <h2>Resep masuk ({incoming.length})</h2>
          {!incoming.length && <p className="card">Tidak ada resep yang menunggu.</p>}
          {incoming.map((v, i) => {
            const p = patient(v);
            const conflicts = allergyConflicts(state, v.id);
            const ok = !conflicts.length || checked.includes(v.id);
            return (
              <article className="card" key={v.id}>
                <div className="row between">
                  <h3>{p.name}</h3>
                  <Badge tone="warn" icon={v.preparing ? 'clock' : 'dot'}>{v.preparing ? 'Sedang disiapkan' : 'Baru diterima'}</Badge>
                </div>
                <p className="muted">Lahir {birthDate(p.dob)}</p>
                <Allergies list={p.allergies} />
                {p.allergies === null && <AskAllergy patientId={p.id} name={p.name} />}
                {conflicts.length > 0 && <Alert tone="danger" icon="block">{conflicts.join(', ')} bertentangan dengan alergi pasien. Hubungi dokter.</Alert>}
                <ul className="list">
                  {v.rx?.map((r, j) => <li key={j}><strong>{medicine(r.medId).name}</strong> × {r.qty}<br />{r.rule}</li>)}
                </ul>
                {conflicts.length > 0 && v.preparing && (
                  <label className="check">
                    <input type="checkbox" checked={ok} onChange={(e) => setChecked(e.target.checked ? [...checked, v.id] : checked.filter((x) => x !== v.id))} />
                    Sudah dikonfirmasi dengan dokter
                  </label>
                )}
                <button
                  className={i === 0 ? 'primary' : ''}
                  disabled={v.preparing && !ok}
                  onClick={() => run((s) => (v.preparing ? handOver(s, v.id, ok) : prepare(s, v.id)))}
                >
                  {v.preparing ? 'Serahkan obat' : 'Siapkan obat'}
                </button>
              </article>
            );
          })}
          {handed.length > 0 && (
            <div className="card">
              <h3>Sudah diserahkan</h3>
              <ul className="list">{handed.map((v) => <li key={v.id}><Icon name="check" /> {patient(v).name}, kunjungan selesai</li>)}</ul>
            </div>
          )}
        </section>
        <section className="card scroll">
          <h2>Stok obat</h2>
          <table>
            <thead><tr><th>Obat</th><th>Stok</th><th>Minimum</th><th>Status</th><th /></tr></thead>
            <tbody>
              {MEDICINES.map((m) => {
                const low = state.stock[m.id] < m.min;
                return (
                  <tr key={m.id}>
                    <td>{m.name}</td><td>{state.stock[m.id]}</td><td>{m.min}</td>
                    <td><Badge tone={low ? 'danger' : 'ok'} icon={low ? 'alert' : 'check'}>{low ? 'Menipis' : 'Aman'}</Badge></td>
                    <td><button onClick={() => run((s) => restock(s, m.id))} aria-label={`Tambah 100 stok ${m.name}`}>+100</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
