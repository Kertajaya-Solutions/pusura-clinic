'use client';
import Link from 'next/link';
import { medicine } from '../../../lib/logic.ts';
import { useArrivals, useDemo } from '../../../lib/store.ts';
import { Status } from '../../ui.tsx';
import { ShopNav, deliveryText } from '../shared.tsx';

export default function Pesanan() {
  const state = useDemo();
  // highlights a row whose status was changed from another tab
  const changed = useArrivals(state.orders.map((o) => `${o.no}|${o.status}`));
  return (
    <div className="prose">
      <h1 className="page-title">Pesanan saya</h1>
      <ShopNav />
      {!state.orders.length && <p>Belum ada pesanan. <Link href="/toko/">Lihat obat</Link>.</p>}
      <ul className="rows">
        {state.orders.toReversed().map((o) => (
          <li key={o.no} className={changed.has(`${o.no}|${o.status}`) ? 'arrived' : undefined}>
            <h2 className="num">{o.no}</h2>
            <p><Status value={o.status} /></p>
            <p>{o.items.map((i) => `${medicine(i.medId).name} × ${i.qty}`).join(', ')}</p>
            <p>{deliveryText(o.delivery)}</p>
            {o.reason && <p>Alasan: {o.reason}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
