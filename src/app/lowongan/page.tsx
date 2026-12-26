'use client';
import { useRef, useState, type FormEvent } from 'react';
import { JOBS } from '../../lib/content.ts';
import { applyJob } from '../../lib/logic.ts';
import { SuraSays } from '../sura.tsx';
import { Alert, useAction } from '../ui.tsx';

export default function Lowongan() {
  const { run, message } = useAction();
  const nameRef = useRef<HTMLInputElement>(null);
  const [job, setJob] = useState(JOBS[0].title);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);
  const [place, setPlace] = useState('');
  const openings = JOBS.filter((j) => !place || j.place === place);
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (run((s) => applyJob(s, { job, name, phone }))) { setSent(true); setName(''); setPhone(''); }
  };
  const apply = (title: string) => {
    setJob(title);
    setSent(false);
    nameRef.current?.focus();
  };
  return (
    <>
      <h1 className="page-title">Lowongan</h1>
      <p className="note">Contoh lowongan. Jangan isi data asli.</p>
      <div className="careers">
        <div>
          <label className="search">Kota
            <select value={place} onChange={(e) => setPlace(e.target.value)}><option value="">Semua kota</option><option>Surabaya</option><option>Sidoarjo</option></select>
          </label>
          <ul className="jobs">
            {openings.map((j) => (
              <li key={j.title} className={job === j.title ? 'tone-pink' : undefined}>
                <h2>{j.title}</h2>
                <p>{j.place}. {j.text}</p>
                <button onClick={() => apply(j.title)} aria-label={`Lamar ${j.title}`}>Lamar</button>
              </li>
            ))}
          </ul>
          {!openings.length && <SuraSays pose="wait">Belum ada lowongan di kota ini.</SuraSays>}
        </div>
        <form className="apply tone-blue" onSubmit={send}>
          <h2>Lamar: {job}</h2>
          <label>Posisi<select value={job} onChange={(e) => setJob(e.target.value)}>{JOBS.map((j) => <option key={j.title}>{j.title}</option>)}</select></label>
          <label>Nama lengkap<input ref={nameRef} maxLength={60} value={name} onChange={(e) => { setName(e.target.value); setSent(false); }} placeholder="Pelamar Contoh" /></label>
          <label>Nomor HP<input maxLength={16} inputMode="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setSent(false); }} placeholder="08000000000" /></label>
          <button>Kirim lamaran</button>
          {sent && <Alert tone="ok" live="status">Lamaran contoh tersimpan di perangkat ini. Tidak ada yang dikirim.</Alert>}
          {message}
        </form>
      </div>
    </>
  );
}
