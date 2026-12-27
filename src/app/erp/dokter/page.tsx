'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DEMO_TODAY, DOCTORS, MEDICINES, type RxItem, type State, type Visit } from '../../../lib/data.ts';
import { advance, age, branchName, conflicting, medicine, prescribe } from '../../../lib/logic.ts';
import { useArrivals, useDemo, useReady } from '../../../lib/store.ts';
import { Icon } from '../../icons.tsx';
import { Alert, Status, birthDate, day, useAction } from '../../ui.tsx';

export default function Dokter() {
  const state = useDemo();
  const ready = useReady();
  const { run, message } = useAction();
  const [doctorId, setDoctorId] = useState('d1');
  const [openId, setOpenId] = useState('');
  const arrived = useArrivals(state.visits.filter((v) => v.status === 'Menunggu dokter').map((v) => v.id));
  const queue = state.visits.filter((v) => v.doctorId === doctorId && v.date === DEMO_TODAY && v.status !== 'Terdaftar');
  const current = queue.find((v) => v.status === 'Diperiksa');
  const shown = queue.find((v) => v.id === openId) ?? current;
  const waiting = queue.filter((v) => v.status === 'Menunggu dokter');
  const name = (v: Visit) => state.patients.find((p) => p.id === v.patientId)?.name;

  if (!ready) return <div className="empty" role="status"><h1>Ruang periksa</h1><p>Memuat antrean…</p></div>;

  return (
    <div className="exam-screen">
      <h1 className="visually-hidden">Ruang periksa</h1>
      <aside className="rail">
        <label>Masuk sebagai
          <select value={doctorId} onChange={(e) => { setDoctorId(e.target.value); setOpenId(''); }}>
            {DOCTORS.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <p className="muted">Cabang {branchName(DOCTORS.find((d) => d.id === doctorId)!.branchId)}</p>
        <h2>Antrean hari ini, <span className="num">{waiting.length}</span> menunggu</h2>
        {message}
        {!queue.length && <p className="muted">Belum ada pasien.</p>}
        <ul className="queue">
          {queue.map((v) => (
            <li key={v.id} className={arrived.has(v.id) ? 'arrived' : undefined} aria-current={v === shown || undefined}>
              <div>
                <strong>{name(v)}</strong>
                <Status value={v.status} />
              </div>
              {v.status === 'Menunggu dokter' && !current && (
                <button className={v === waiting[0] ? 'primary' : ''} onClick={() => { if (run((s) => advance(s, v.id, 'Diperiksa'))) setOpenId(v.id); }}>
                  Panggil
                </button>
              )}
            </li>
          ))}
        </ul>
      </aside>
      {shown ? <Exam key={shown.id} state={state} visit={shown} onSave={() => setOpenId(shown.id)} /> : (
        <div className="empty">
          <h2>{waiting.length ? 'Belum ada pasien di ruang periksa' : 'Antrean kosong'}</h2>
          <p>{waiting.length ? 'Tekan Panggil pada antrean untuk mulai memeriksa.' : 'Pasien muncul di sini setelah pendaftaran memasukkannya ke antrean.'}</p>
        </div>
      )}
    </div>
  );
}

function Exam({ state, visit, onSave }: { state: State; visit: Visit; onSave: () => void }) {
  const patient = state.patients.find((p) => p.id === visit.patientId)!;
  const { run, message } = useAction();
  const [note, setNote] = useState(visit.note ?? '');
  const [rx, setRx] = useState<RxItem[]>(visit.rx ?? []);
  const [medId, setMedId] = useState('para');
  const [qty, setQty] = useState(10);
  const [rule, setRule] = useState(() => medicine('para').rule);
  const editing = visit.status === 'Diperiksa';
  const allergies = patient.allergies;
  // the list scrolls on its own: bring a newly added medicine into view
  const list = useRef<HTMLDivElement>(null);
  const count = useRef(rx.length);
  useEffect(() => {
    if (rx.length > count.current) list.current?.scrollTo({ top: list.current.scrollHeight });
    count.current = rx.length;
  }, [rx.length]);

  const clashes = rx.filter((r) => conflicting(allergies, [r]).length > 0).length;

  function add(e: FormEvent) {
    e.preventDefault();
    setRx([...rx, { medId, qty, rule: rule.trim() }]);
  }

  return (
    <section className="patient" aria-label="Pasien yang diperiksa">
      <header className="patient-bar">
        <div className="patient-name">
          <h2>{patient.name}</h2>
          {!allergies ? <Alert tone="warn">Alergi belum ditanyakan</Alert>
            : allergies.length ? <Alert tone="danger">Alergi: {allergies.join(', ')}</Alert>
            : <span className="badge ok"><Icon name="check" /> Tidak ada alergi tercatat</span>}
        </div>
        <dl className="facts">
          <div><dt>Usia</dt><dd>{age(patient.dob)} tahun</dd></div>
          <div><dt>Tanggal lahir</dt><dd>{birthDate(patient.dob)}</dd></div>
          <div><dt>NIK</dt><dd>{patient.nik}</dd></div>
          <div><dt>Penjamin</dt><dd>{visit.payer}</dd></div>
          <div><dt>Status</dt><dd><Status value={visit.status} /></dd></div>
        </dl>
      </header>
      <div className="exam">
        <div className="history">
          <h3>Riwayat</h3>
          {!patient.history.length && <p className="muted">Belum ada riwayat.</p>}
          <ul className="list">
            {patient.history.map((h) => <li key={h.date}><time dateTime={h.date}>{day(h.date)}</time>{h.note}</li>)}
          </ul>
        </div>
        <div className="work">
          <div className="work-body">
            <label>Catatan periksa<textarea rows={2} value={note} disabled={!editing} onChange={(e) => setNote(e.target.value)} /></label>
            {/* stays in view when the list scrolls, so a clash can never be scrolled out of sight */}
            <div className="rx-head">
              <h3>Resep</h3>
              {clashes > 0 && <span className="badge danger"><Icon name="alert" /> {clashes} obat bertentangan dengan alergi</span>}
            </div>
            <div className="rx-list" ref={list}>
            <table className="rx">
              <thead><tr><th scope="col">Obat</th><th scope="col">Jumlah</th><th scope="col">Aturan pakai</th><th scope="col"><span className="visually-hidden">Tindakan</span></th></tr></thead>
              <tbody>
                {rx.map((r, i) => {
                  const m = medicine(r.medId);
                  const clash = conflicting(allergies, [r]).length > 0;
                  return (
                    <tr key={i} className={clash ? 'clash' : undefined}>
                      <td>
                        {m.name}
                        {clash && <span className="clash-note" role="alert"><Icon name="alert" size={16} /> Bertentangan dengan alergi {m.allergen}</span>}
                      </td>
                      <td className="num">{r.qty}</td>
                      <td>{r.rule}</td>
                      <td>{editing && <button type="button" className="quiet icon-only" aria-label={`Hapus ${m.name}`} onClick={() => setRx(rx.filter((_, j) => j !== i))}><Icon name="x" /></button>}</td>
                    </tr>
                  );
                })}
                {!rx.length && <tr><td colSpan={4} className="muted">{editing ? 'Belum ada obat. Tambahkan di baris bawah.' : 'Tidak ada obat.'}</td></tr>}
              </tbody>
            </table>
            </div>
            {editing && (
              <form className="rx-add" onSubmit={add}>
                <select aria-label="Obat" value={medId} onChange={(e) => { setMedId(e.target.value); setRule(medicine(e.target.value).rule); }}>
                  {MEDICINES.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <input className="num" aria-label="Jumlah" type="number" min={1} step={1} required value={qty || ''} onChange={(e) => setQty(Number(e.target.value))} />
                <input aria-label="Aturan pakai" required pattern=".*\S.*" value={rule} onChange={(e) => setRule(e.target.value)} />
                <button>Tambah</button>
              </form>
            )}
          </div>
          <div className="save-bar">
            {message}
            {editing
              ? <button className="primary" onClick={() => { onSave(); run((s) => prescribe(s, visit.id, note, rx)); }}>Simpan dan kirim ke apotek</button>
              : <span className="badge ok"><Icon name="check" /> Resep sudah dikirim ke apotek</span>}
          </div>
        </div>
      </div>
    </section>
  );
}
