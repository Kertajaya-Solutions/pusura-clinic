'use client';
import { useState } from 'react';
import type { Pose } from '../lib/sura.ts';
import { Sura } from './sura.tsx';

// A child's first visit, one tap per step. Sura changes pose. It never promises that nothing will hurt.
const STEPS: { name: string; pose: Pose; text: string }[] = [
  { name: 'Datang', pose: 'greet', text: 'Kamu datang bersama Ayah atau Ibu. Di loket, sebutkan namamu.' },
  { name: 'Menunggu', pose: 'wait', text: 'Duduk dulu sebentar. Boleh bawa buku atau boneka kesayanganmu.' },
  { name: 'Dokter mendengar dada', pose: 'listen', text: 'Dokter menempelkan stetoskop ke dadamu. Rasanya bisa dingin. Tarik napas pelan.' },
  { name: 'Selesai', pose: 'cheer', text: 'Sudah selesai. Ayah atau Ibu mendengarkan pesan dokter.' },
];

export function FirstVisit() {
  const [step, setStep] = useState(0);
  const now = STEPS[step];
  return (
    <div className="visit">
      <ol className="visit-steps">
        {STEPS.map((s, i) => (
          <li key={s.name}><button aria-pressed={i === step} aria-controls="visit-story" onClick={() => setStep(i)}><span className="num">{i + 1}</span> {s.name}</button></li>
        ))}
      </ol>
      <div className="visit-stage" id="visit-story">
        <div className="visit-words" aria-live="polite">
          <p className="visit-text">{now.text}</p>
          <p className="visit-brave">Kalau takut, bilang saja.</p>
          <p className="note">Contoh alur kunjungan.</p>
        </div>
        <Sura pose={now.pose} size={220} soft />
      </div>
    </div>
  );
}
