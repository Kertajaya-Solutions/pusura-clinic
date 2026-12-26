'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { medicine, orderCart, setCart, setDelivery } from '../../../lib/logic.ts';
import { useDemo } from '../../../lib/store.ts';
import { SuraSays } from '../../sura.tsx';
import { Alert, rupiah, useAction } from '../../ui.tsx';
import { DeliveryFields, PICKUP, ShopNav, deliveryText } from '../shared.tsx';

export default function Keranjang() {
  const state = useDemo();
  const { run, message } = useAction();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const delivery = state.delivery ?? PICKUP;
  const [placed, setPlaced] = useState('');
  const items = Object.entries(state.cart);
  const total = items.reduce((sum, [id, qty]) => sum + medicine(id).price * qty, 0);
  const order = state.orders.find((o) => o.no === placed);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    let no = '';
    if (run((s) => { const r = orderCart(s, { name, phone, delivery }); no = r.order.no; return r.state; })) setPlaced(no);
  };

  return (
    <div className="prose">
      <h1 className="page-title">Keranjang</h1>
      <ShopNav />
      {order && !items.length && (
        <Alert tone="ok" live="status">Pesanan contoh {order.no} diterima. {deliveryText(order.delivery)}.</Alert>
      )}
      {!items.length && !order && <SuraSays pose="wait">Keranjangnya masih kosong. <Link href="/toko/">Pilih obat</Link></SuraSays>}
      {items.length > 0 && (
        <form className="form" onSubmit={submit}>
          <ul className="rows goods">
            {items.map(([id, qty]) => (
              <li key={id}>
                <div><h2>{medicine(id).name}</h2><p>{rupiah(medicine(id).price * qty)}</p></div>
                <label>Jumlah<input className="num" type="number" min={1} step={1} value={qty} aria-label={`Jumlah ${medicine(id).name}`} onChange={(e) => run((s) => setCart(s, id, Math.max(1, Math.trunc(Number(e.target.value)) || 1)))} /></label>
                <button type="button" className="quiet" onClick={() => run((s) => setCart(s, id, 0))} aria-label={`Hapus ${medicine(id).name}`}>Hapus</button>
              </li>
            ))}
          </ul>
          <p className="price">Total {rupiah(total)}</p>
          <label>Nama penerima<input maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="Pembeli Contoh" /></label>
          <label>Nomor HP<input maxLength={16} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08000000000" /></label>
          <DeliveryFields value={delivery} onChange={(d) => run((s) => setDelivery(s, d))} />
          <p>Pembayaran: Simulasi. Tidak ada uang yang dipindahkan.</p>
          <button className="primary">Buat pesanan contoh</button>
          {message}
        </form>
      )}
    </div>
  );
}
