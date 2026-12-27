'use client';
import { useState } from 'react';
import { BRANCHES, DEMO_TODAY, PAYERS } from '../../../lib/data.ts';
import { PERIOD_MONTHS, dashboard, shares, type Period } from '../../../lib/logic.ts';
import { useDemo, useReady } from '../../../lib/store.ts';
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
  const ready = useReady();
  const [branchId, setBranch] = useState('all');
  const [period, setPeriod] = useState<Period>('month');
  const [index, setIndex] = useState(NOW);
  const data = dashboard(state, { branchId, period, index });
  const count = 12 / PERIOD_MONTHS[period];
  const units = Object.entries(data.revenue).sort(([, a], [, b]) => b - a);
  const top = Math.max(units[0][1], 1);
  const percent = shares(PAYERS.map((p) => data.payers[p]));
  const branch = BRANCHES.find((b) => b.id === branchId)?.name ?? 'Semua cabang';

  return (
    <div className="mgmt">
      <div className="screen-head">
        <div>
          <h1>Dashboard manajemen</h1>
          <p>{branch}, {label(period, index)}</p>
        </div>
        <button className="primary no-print" onClick={() => window.print()}><Icon name="printer" /> Cetak laporan</button>
      </div>
      <div className="toolbar no-print">
        <label>Cabang
          <select value={branchId} onChange={(e) => setBranch(e.target.value)}>
            <option value="all">Semua cabang</option>
            {BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>
        <div className="segmented" role="group" aria-label="Periode">
          {PERIODS.map(([p, text]) => (
            <button key={p} aria-pressed={p === period} onClick={() => { setPeriod(p); setIndex(Math.floor(NOW / PERIOD_MONTHS[p])); }}>{text}</button>
          ))}
        </div>
        <label>Pilih waktu
          <select value={index} onChange={(e) => setIndex(Number(e.target.value))}>
            {Array.from({ length: count }, (_, i) => <option key={i} value={i}>{label(period, i)}</option>)}
          </select>
        </label>
      </div>
      {!ready ? <p className="muted">Memuat data…</p> : (
        <>
          <div className="figures">
            <section className="figure-main">
              <h2>Pendapatan</h2>
              <p className="figure">{rupiah(data.total)}</p>
              <p className="muted">dari kunjungan selesai, {label(period, index)}</p>
            </section>
            <section>
              <h2>Jumlah kunjungan</h2>
              <p className="figure" data-figure="visits">{data.patients.toLocaleString('id-ID')}</p>
              <p className="muted">dalam periode ini</p>
            </section>
            <section>
              <h2>Waktu tunggu</h2>
              <p className="figure">{data.wait.toLocaleString('id-ID')} menit</p>
              <p className="muted">rata-rata sampai diperiksa</p>
            </section>
          </div>
          {!data.patients && <p className="empty-note">Belum ada kunjungan pada periode ini.</p>}
          <section className="block">
            <h2>Pendapatan per unit</h2>
            <table className="chart">
              <tbody>
                {units.map(([unit, value]) => (
                  <tr key={unit}>
                    <th scope="row">{unit}</th>
                    <td aria-hidden="true">{value > 0 && <div className="bar" style={{ width: `${(value / top) * 100}%` }} />}</td>
                    <td className="amount">{rupiah(value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className="block">
            <h2>Porsi penjamin</h2>
            <div className="stack" aria-hidden="true">
              {PAYERS.map((p, i) => data.payers[p] > 0 && <span key={p} className={`series-${i + 1}`} style={{ flexGrow: data.payers[p] }} />)}
            </div>
            <ul className="legend">
              {PAYERS.map((p, i) => (
                <li key={p}>
                  <span className={`key series-${i + 1}`} aria-hidden="true" />
                  <span>{p}</span>
                  <strong>{percent[i]}%</strong>
                  <span className="muted">{data.payers[p].toLocaleString('id-ID')} kunjungan</span>
                </li>
              ))}
            </ul>
          </section>
          <p className="muted">Data contoh, bukan angka Klinik Pusura.</p>
        </>
      )}
    </div>
  );
}
