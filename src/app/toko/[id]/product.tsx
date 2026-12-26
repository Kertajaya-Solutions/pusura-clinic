'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { medicine, needsRx, setCart, setDelivery } from '../../../lib/logic.ts';
import { useDemo } from '../../../lib/store.ts';
import { Badge, rupiah, useAction } from '../../ui.tsx';
import { DeliveryFields, PICKUP, ShopNav } from '../shared.tsx';

export function Product({ id }: { id: string }) {
  const state = useDemo();
  const { run, message } = useAction();
  const [qty, setQty] = useState(1);
  const m = medicine(id);
  const stock = state.stock[id] ?? 0;
  const inCart = state.cart[id] ?? 0;
  const add = (e: FormEvent) => {
    e.preventDefault();
    run((s) => setCart(s, id, (s.cart[id] ?? 0) + qty));
  };
  return (
    <>
      <ShopNav />
      <div className="product">
        <div>
          <h1 className="page-title">{m.name}</h1>
          <p className="price">{rupiah(m.price)} <small>per satuan, Contoh</small></p>
          <dl className="details">
            <div><dt>Golongan</dt><dd>{m.cls} (Contoh)</dd></div>
            <div><dt>Nomor izin edar</dt><dd>Contoh</dd></div>
            <div><dt>Apoteker penanggung jawab</dt><dd>Contoh</dd></div>
          </dl>
          <p>Baca aturan pakai pada kemasan.</p>
        </div>
        <div className="buy">
          <p>{stock > m.min ? <Badge tone="ok" icon="check">Stok tersedia</Badge> : stock > 0 ? <Badge tone="warn" icon="alert">Stok menipis</Badge> : <Badge tone="danger" icon="block">Stok habis</Badge>}</p>
          {needsRx(id) ? (
            <>
              <p>Obat ini hanya bisa dibeli dengan resep dokter. Jumlah mengikuti resep. Setelah apoteker menyetujui, obat diambil di cabang atau diantar.</p>
              <p><Link className="btn primary" href="/toko/resep/">Tebus resep</Link></p>
            </>
          ) : (
            <form onSubmit={add}>
              <label>Jumlah<input className="num" type="number" required min={1} max={Math.max(stock - inCart, 0)} step={1} value={qty || ''} onChange={(e) => setQty(Math.trunc(Number(e.target.value)))} /></label>
              <DeliveryFields value={state.delivery ?? PICKUP} onChange={(d) => run((s) => setDelivery(s, d))} />
              <button className="primary" disabled={stock <= inCart}>Tambah ke keranjang</button>
              {inCart > 0 && <p role="status">Di keranjang: <span className="num">{inCart}</span>. <Link href="/toko/keranjang/">Lihat keranjang</Link></p>}
            </form>
          )}
          {message}
        </div>
      </div>
    </>
  );
}
