'use client';
import { useState } from 'react';
import { BRANCHES, DEMO_TODAY, PAYERS } from '../../../lib/data.ts';
import { PERIOD_MONTHS, dashboard, type Period } from '../../../lib/logic.ts';
import { useDemo } from '../../../lib/store.ts';
import { Icon } from '../../icons.tsx';
import { rupiah } from '../../ui.tsx';

const YEAR = DEMO_TODAY.slice(0, 4);
const NOW = Number(DEMO_TODAY.slice(5, 7)) - 1;
const PERIODS: [Period, string][] = [['month', 'Bulan'], ['quarter', 'Triwulan'], ['semester', 'Semester'], ['year', 'Tahun']];

function label(period: Period, i: number) {
  if (period === 'month') return new Date(Number(YEAR), i, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  if (period === 'year') return `Tahun ${YEAR}`;
  return `${period === 'quarter' ? 'Triwulan' : 'Semester'} ${i + 1} ${YEAR}`;
}

export default function Manajemen() {
  const state = useDemo();
  const [branchId, setBranch] = useState('all');
  const [period, setPeriod] = useState<Period>('month');
  const [index, setIndex] = useState(NOW);
  const data = dashboard(state, { branchId, period, index });
  const count = 12 / PERIOD_MONTHS[period];
  const top = Math.max(...Object.values(data.revenue), 1);
  const branch = BRANCHES.find((b) => b.id === branchId)?.name ?? 'Semua cabang';

  return (
    <>
      <div className="row between">
        <h1>Dashboard manajemen</h1>
        <button className="primary no-print" onClick={() => window.print()}><Icon name="printer" /> Cetak laporan</button>
      </div>
      <p><strong>{branch}</strong> · {label(period, index)}</p>
      <div className="card grid no-print">
        <label>Cabang
          <select value={branchId} onChange={(e) => setBranch(e.target.value)}>
            <option value="all">Semua cabang</option>
            {BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>Periode</legend>
          <div className="row">
            {PERIODS.map(([p, text]) => (
              <button key={p} aria-pressed={p === period} onClick={() => { setPeriod(p); setIndex(Math.floor(NOW / PERIOD_MONTHS[p])); }}>
                {p === period && <Icon name="check" />}{text}
              </button>
            ))}
          </div>
        </fieldset>
        <label>Pilih waktu
          <select value={index} onChange={(e) => setIndex(Number(e.target.value))}>
            {Array.from({ length: count }, (_, i) => <option key={i} value={i}>{label(period, i)}</option>)}
          </select>
        </label>
      </div>
      <div className="grid stats" style={{ marginBottom: 16 }}>
        <div className="card"><h2>Jumlah kunjungan</h2><p className="stat">{data.patients.toLocaleString('id-ID')}</p><p className="muted">dalam periode ini</p></div>
        <div className="card"><h2>Pendapatan</h2><p className="stat">{rupiah(data.total)}</p><p className="muted">dari kunjungan selesai</p></div>
        <div className="card"><h2>Waktu tunggu</h2><p className="stat">{data.wait.toLocaleString('id-ID')} menit</p><p className="muted">rata-rata sampai diperiksa</p></div>
      </div>
      <section className="card">
        <h2>Pendapatan per unit</h2>
        <table>
          <tbody>
            {Object.entries(data.revenue).map(([unit, value]) => (
              <tr key={unit}>
                <th scope="row" style={{ width: '22%' }}>{unit}</th>
                <td style={{ width: '22%' }}>{rupiah(value)}</td>
                <td><div className="bar" style={{ width: `${(value / top) * 100}%` }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card">
        <h2>Porsi penjamin</h2>
        <table>
          <tbody>
            {PAYERS.map((p) => {
              const share = data.patients ? Math.round((data.payers[p] / data.patients) * 100) : 0;
              return (
                <tr key={p}>
                  <th scope="row" style={{ width: '22%' }}>{p}</th>
                  <td style={{ width: '22%' }}>{share}% ({data.payers[p].toLocaleString('id-ID')})</td>
                  <td><div className="bar" style={{ width: `${share}%` }} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <p className="muted">Data contoh, bukan angka Klinik Pusura.</p>
    </>
  );
}
