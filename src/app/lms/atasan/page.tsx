'use client';
import { MODULES, STAFF } from '../../../lib/data.ts';
import { useDemo } from '../../../lib/store.ts';
import { Icon } from '../../icons.tsx';
import { Badge, day } from '../../ui.tsx';

export default function Atasan() {
  const state = useDemo();
  const done = STAFF.filter((s) => state.passed[s.id]).length;
  return (
    <>
      <h1>Pantauan pelatihan</h1>
      <p><strong>{done} dari {STAFF.length}</strong> staf sudah selesai: {MODULES[0].title}</p>
      <section className="card scroll">
        <table>
          <thead><tr><th>Nama</th><th>Cabang</th><th>Status</th><th>Nilai</th><th>Tanggal</th></tr></thead>
          <tbody>
            {STAFF.map((s) => {
              const r = state.passed[s.id];
              return (
                <tr key={s.id}>
                  <td>{s.name}</td><td>{s.branch}</td>
                  <td><Badge tone={r ? 'ok' : 'warn'} icon={r ? 'check' : 'clock'}>{r ? 'Selesai' : 'Belum'}</Badge></td>
                  <td>{r?.score ?? '-'}</td><td>{r ? day(r.date) : '-'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <button className="primary no-print" onClick={() => window.print()}><Icon name="printer" /> Cetak daftar</button>
    </>
  );
}
