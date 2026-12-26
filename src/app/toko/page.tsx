'use client';
import Link from 'next/link';
import { useState } from 'react';
import { MEDICINES } from '../../lib/data.ts';
import { medicine, needsRx, setCart } from '../../lib/logic.ts';
import { useDemo } from '../../lib/store.ts';
import { SuraSays } from '../sura.tsx';
import { rupiah, useAction } from '../ui.tsx';
import { ShopNav } from './shared.tsx';

const FILTERS = [['semua', 'Semua'], ['bebas', 'Tanpa resep'], ['resep', 'Perlu resep']] as const;

export default function Toko() {
  const state = useDemo();
  const { run, message } = useAction();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>('semua');
  const found = MEDICINES.filter((m) => m.name.toLowerCase().includes(query.trim().toLowerCase())
    && (filter === 'semua' || needsRx(m.id) === (filter === 'resep')));
  const basket = Object.entries(state.cart);
  return (
    <>
      <h1 className="page-title">Toko obat</h1>
      <p className="note">Contoh harga dan golongan. Pembayaran hanya simulasi.</p>
      <ShopNav />
      <div className="shop">
        <div>
          <div className="shop-tools">
            <label className="search">Cari obat<input type="search" maxLength={60} value={query} onChange={(e) => setQuery(e.target.value)} /></label>
            <div className="filters" role="group" aria-label="Saring obat">
              {FILTERS.map(([key, text]) => <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{text}</button>)}
            </div>
          </div>
          {message}
          <ul className="goods-grid" aria-live="polite">
            {found.map((m) => (
              <li key={m.id}>
                <h2><Link href={`/toko/${m.id}/`}>{m.name}</Link></h2>
                <p>{m.cls}. {rupiah(m.price)} per satuan.</p>
                {needsRx(m.id)
                  ? <Link className="btn" href="/toko/resep/">Perlu resep</Link>
                  : <button onClick={() => run((s) => setCart(s, m.id, (s.cart[m.id] ?? 0) + 1))} aria-label={`Tambah ${m.name} ke keranjang`}>Tambah{state.cart[m.id] ? ` (${state.cart[m.id]})` : ''}</button>}
              </li>
            ))}
          </ul>
          {!found.length && <SuraSays pose="wait">Obat itu belum ada di daftar. Coba nama lain.</SuraSays>}
        </div>
        <aside className="basket" aria-label="Ringkasan keranjang">
          <h2>Keranjang</h2>
          {!basket.length && <p>Belum ada obat.</p>}
          <ul className="list">
            {basket.map(([id, qty]) => <li key={id}>{medicine(id).name} × {qty}</li>)}
          </ul>
          {basket.length > 0 && <p className="price">Total {rupiah(basket.reduce((sum, [id, qty]) => sum + medicine(id).price * qty, 0))}</p>}
          <Link className="btn" href="/toko/keranjang/">Buka keranjang</Link>
        </aside>
      </div>
    </>
  );
}
