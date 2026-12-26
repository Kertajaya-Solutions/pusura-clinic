'use client';
import { useState, type ReactNode } from 'react';
import { rupiah } from '../lib/content.ts';
import { act } from '../lib/store.ts';
import type { State } from '../lib/data.ts';
import { Icon, type IconName } from './icons.tsx';

const BADGES: Record<string, [string, IconName]> = {
  'Menunggu konfirmasi': ['warn', 'clock'], Terkonfirmasi: ['ok', 'check'], Terdaftar: ['', 'dot'],
  'Menunggu apoteker': ['warn', 'clock'], Diterima: ['ok', 'check'], Disetujui: ['ok', 'check'], Ditolak: ['danger', 'block'],
  'Menunggu dokter': ['warn', 'clock'], Diperiksa: ['', 'stethoscope'], 'Menunggu obat': ['warn', 'pill'], Selesai: ['ok', 'check'],
};

export function Badge({ tone = '', icon, children }: { tone?: string; icon: IconName; children: ReactNode }) {
  return <span className={`badge ${tone}`}><Icon name={icon} /> {children}</span>;
}

export function Alert({ tone, icon = tone === 'ok' ? 'check' : 'alert', live, children }: { tone: 'ok' | 'warn' | 'danger'; icon?: IconName; live?: 'alert' | 'status'; children: ReactNode }) {
  return <p className={`alert ${tone}`} role={live}><Icon name={icon} /> <span>{children}</span></p>;
}

export function Allergies({ list }: { list: string[] | null }) {
  if (!list) return <Alert tone="warn">Alergi belum ditanyakan</Alert>;
  return list.length ? <Alert tone="danger" live="alert">ALERGI: {list.join(', ')}</Alert> : <Alert tone="ok">Tidak ada alergi tercatat</Alert>;
}

export function Status({ value }: { value: string }) {
  const [tone, icon] = BADGES[value] ?? ['', 'dot'];
  return <Badge tone={tone} icon={icon}>{value}</Badge>;
}

// Runs a state change and keeps the error message to show on screen.
export function useAction() {
  const [error, setError] = useState('');
  const run = (change: (s: State) => State) => {
    try {
      act(change);
      setError('');
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  };
  const message = error ? <Alert tone="danger" live="alert">{error}</Alert> : null;
  return { run, message };
}

const format = (iso: string, weekday?: 'short') =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { weekday, day: 'numeric', month: 'short', year: 'numeric' });
export const day = (iso: string) => format(iso, 'short');
export const birthDate = (iso: string) => format(iso);
export { rupiah };
