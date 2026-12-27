'use client';
import { useState } from 'react';
import { Icon } from '../../icons.tsx';
import { MEDICINES, type Visit } from '../../../lib/data.ts';
import { allergyConflicts, handOver, medicine, prepare, restock } from '../../../lib/logic.ts';
import { useDemo, useReady } from '../../../lib/store.ts';
import { Alert, Allergies, Badge, birthDate, useAction } from '../../ui.tsx';
import { AskAllergy } from './ask.tsx';
import { OnlineOrders } from './online.tsx';

export default function Apotek() {
  const state = useDemo();
  const ready = useReady();
  const { run, message } = useAction();
  const [checked, setChecked] = useState<string[]>([]);
  const incoming = state.visits.filter((v) => v.status === 'Menunggu obat');
  const handed = state.visits.filter((v) => v.status === 'Selesai');
  const patient = (v: Visit) => state.patients.find((p) => p.id === v.patientId)!;

  const low = MEDICINES.filter((m) => state.stock[m.id] < m.min);
  const enough = MEDICINES.filter((m) => state.stock[m.id] >= m.min);
  const stockRow = (m: (typeof MEDICINES)[number], isLow: boolean) => (
    <li key={m.id} className="stock-row">
      <div>
        <strong>{m.name}</strong>
        <span className="num">{state.stock[m.id]} <span className="muted">dari minimum {m.min}</span></span>
      </div>
      <Badge tone={isLow ? 'danger' : 'ok'} icon={isLow ? 'alert' : 'check'}>{isLow ? 'Menipis' : 'Aman'}</Badge>
      <button onClick={() => run((s) => restock(s, m.id))} aria-label={`Tambah 100 stok ${m.name}`}>+100</button>
    </li>
  );

  if (!ready) return <><h1>Apotek</h1><p className="muted">Memuat resep…</p></>;

  return (
    <>
      <div className="screen-head">
        <h1>Apotek</h1>
        {low.length > 0 && (
          <p className="low-note"><Icon name="alert" /> Stok menipis: {low.map((m) => m.name).join(', ')}</p>
        )}
      </div>
      {message}
      <OnlineOrders />
      <div className="split pharm">
        <section>
          <h2>Resep masuk ({incoming.length})</h2>
          {!incoming.length && <p className="muted">Tidak ada resep yang menunggu.</p>}
          {incoming.map((v, i) => {
            const p = patient(v);
            const conflicts = allergyConflicts(state, v.id);
            const ok = !conflicts.length || checked.includes(v.id);
            return (
              <article className={v.preparing ? 'card rx-work preparing' : 'card rx-work'} key={v.id}>
                <div className="row between">
                  <h3>{p.name}</h3>
                  <Badge tone="warn" icon={v.preparing ? 'clock' : 'dot'}>{v.preparing ? 'Sedang disiapkan' : 'Baru diterima'}</Badge>
                </div>
                <p className="muted">Lahir {birthDate(p.dob)}</p>
                <Allergies list={p.allergies} />
                {p.allergies === null && <AskAllergy patientId={p.id} name={p.name} />}
                {conflicts.length > 0 && <Alert tone="danger" icon="block">{conflicts.join(', ')} bertentangan dengan alergi pasien. Hubungi dokter.</Alert>}
                <table className="meds">
                  <thead><tr><th scope="col">Obat dan aturan pakai</th><th scope="col">Jumlah</th><th scope="col">Stok</th></tr></thead>
                  <tbody>
                    {v.rx?.map((r, j) => (
                      <tr key={j}>
                        <td>
                          <strong>{medicine(r.medId).name}</strong><br />{r.rule}
                          {/* the same medicine on two rows draws on one stock */}
                          {v.rx!.slice(0, j + 1).reduce((sum, x) => sum + (x.medId === r.medId ? x.qty : 0), 0) > state.stock[r.medId]
                            && <span className="short"><Icon name="alert" size={16} /> Stok kurang</span>}
                        </td>
                        <td className="count">{r.qty}</td>
                        <td>{state.stock[r.medId]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
            <div className="handed">
              <h3>Sudah diserahkan</h3>
              <ul className="rowlist">{handed.map((v) => <li key={v.id}><Icon name="check" /> {patient(v).name}, kunjungan selesai</li>)}</ul>
            </div>
          )}
        </section>
        <section className="stock">
          <h2>Stok obat</h2>
          {low.length > 0 ? <ul className="rowlist stock-low">{low.map((m) => stockRow(m, true))}</ul> : <p className="muted">Tidak ada stok yang menipis.</p>}
          <ul className="rowlist stock-ok">{enough.map((m) => stockRow(m, false))}</ul>
        </section>
      </div>
    </>
  );
}
