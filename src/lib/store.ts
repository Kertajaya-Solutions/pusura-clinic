'use client';
// Demo state lives in localStorage; the "storage" event keeps other tabs in step.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { seed, type State } from './data.ts';

const KEY = 'pusura-demo-v2';
const EPOCH = 'pusura-demo-epoch';
const initial = seed();
const listeners = new Set<() => void>();
let cache: { raw: string | null; state: State } = { raw: null, state: initial };

function read(): State {
  const raw = localStorage.getItem(KEY);
  if (raw !== cache.raw) {
    let state = initial;
    // data saved by an older version lacks newer fields and medicines: fill them from the seed
    try { if (raw) { const saved = JSON.parse(raw); state = { ...initial, ...saved, stock: { ...initial.stock, ...saved.stock } }; } } catch { /* broken data: start from the seed */ }
    cache = { raw, state };
  }
  return cache.state;
}

let remote = false; // whether the latest change came from another tab

function subscribe(listener: () => void) {
  const fromOtherTab = () => { remote = true; listener(); };
  listeners.add(listener);
  window.addEventListener('storage', fromOtherTab);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', fromOtherTab);
  };
}

// Always starts from the newest saved state, so one tab cannot overwrite another.
export function act(change: (s: State) => State) {
  localStorage.setItem(KEY, JSON.stringify(change(read())));
  remote = false;
  listeners.forEach((l) => l());
}

export function resetDemo() {
  remote = false;
  localStorage.removeItem(KEY);
  localStorage.setItem(EPOCH, String(Number(localStorage.getItem(EPOCH) ?? 0) + 1));
  listeners.forEach((l) => l());
}

// False in the prerendered page, so a screen can say "loading" instead of showing the starting data.
export const useReady = () => useSyncExternalStore(subscribe, () => true, () => false);
export const useDemo = () => useSyncExternalStore(subscribe, read, () => initial);
export const useEpoch = () => useSyncExternalStore(subscribe, () => localStorage.getItem(EPOCH) ?? '0', () => '0');

// Keys that showed up because another tab changed the state, for a short highlight. Never on load.
export function useArrivals(keys: string[]): ReadonlySet<string> {
  const known = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());
  const joined = keys.join('|');
  useEffect(() => {
    const before = known.current;
    const added = before && remote ? keys.filter((k) => !before.has(k)) : [];
    if (added.length) setFresh((f) => new Set([...f, ...added]));
    known.current = new Set(keys);
  }, [joined]);
  return fresh;
}
