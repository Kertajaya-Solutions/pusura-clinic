'use client';
import { useState, type FormEvent } from 'react';
import { MEDICINES } from '../../../lib/data.ts';
import { recordAllergies } from '../../../lib/logic.ts';
import { useAction } from '../../ui.tsx';

const KNOWN = [...new Set(MEDICINES.map((m) => m.allergen).filter(Boolean))];

// Shown on a card while nobody has asked the patient yet. The answer is saved to the patient.
export function AskAllergy({ patientId, name }: { patientId: string; name: string }) {
  const { run, message } = useAction();
  const [picked, setPicked] = useState<string[]>([]);
  const [other, setOther] = useState('');
  const save = (e: FormEvent) => {
    e.preventDefault();
    const list = [...picked, other.trim()].filter(Boolean);
    if (list.length) run((s) => recordAllergies(s, patientId, list));
  };
  return (
    <form onSubmit={save}>
      <fieldset>
        <legend>Tanyakan alergi obat</legend>
        <div className="row">
          {KNOWN.map((a) => (
            <label className="check" key={a}><input type="checkbox" checked={picked.includes(a)} onChange={(e) => setPicked(e.target.checked ? [...picked, a] : picked.filter((x) => x !== a))} /> {a}</label>
          ))}
        </div>
        <label>Alergi lain<input value={other} maxLength={60} onChange={(e) => setOther(e.target.value)} /></label>
        <div className="row">
          <button disabled={!picked.length && !other.trim()} aria-label={`Simpan alergi ${name}`}>Simpan alergi</button>
          <button type="button" onClick={() => run((s) => recordAllergies(s, patientId, []))} aria-label={`${name} tidak ada alergi`}>Tidak ada alergi</button>
        </div>
      </fieldset>
      {message}
    </form>
  );
}
