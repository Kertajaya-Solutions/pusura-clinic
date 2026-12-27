'use client';
import { MODULES, STAFF } from '../../../lib/data.ts';
import { useDemo, useReady } from '../../../lib/store.ts';
import { Icon } from '../../icons.tsx';
import { Badge, day } from '../../ui.tsx';

export default function Atasan() {
  const state = useDemo();
  const ready = useReady();
  const done = STAFF.filter((s) => state.passed[s.id]).length;
  const waiting = STAFF.filter((s) => !state.passed[s.id]);
  return (
    <>
      <div className="screen-head">
        <div>
          <h1>Pantauan pelatihan</h1>
          <p className="muted">{MODULES[0].title}</p>
        </div>
        <button className="primary no-print" onClick={() => window.print()}><Icon name="printer" /> Cetak daftar</button>
      </div>
      {!ready ? <p className="muted">Memuat data…</p> : !STAFF.length ? <p>Belum ada staf.</p> : (
        <section className="panel">
          <p className="summary"><strong>{done} dari {STAFF.length}</strong> staf sudah selesai</p>
          <p>{waiting.length ? `Belum selesai: ${waiting.map((s) => s.name).join(', ')}` : 'Semua staf sudah selesai.'}</p>
          <table className="staff">
            <thead><tr><th>Nama</th><th>Cabang</th><th>Status</th><th>Nilai</th><th>Tanggal</th></tr></thead>
            <tbody>
              {[...waiting, ...STAFF.filter((s) => state.passed[s.id])].map((s) => {
                const r = state.passed[s.id];
                return (
                  <tr key={s.id} className={r ? undefined : 'waiting'}>
                    <th scope="row">{s.name}</th>
                    <td data-label="Cabang">{s.branch}</td>
                    <td data-label="Status"><Badge tone={r ? 'ok' : 'warn'} icon={r ? 'check' : 'clock'}>{r ? 'Selesai' : 'Belum'}</Badge></td>
                    <td data-label="Nilai">{r?.score ?? '-'}</td>
                    <td data-label="Tanggal">{r ? day(r.date) : '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
