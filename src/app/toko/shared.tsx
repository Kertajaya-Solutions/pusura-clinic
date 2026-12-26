'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BRANCHES, type Order } from '../../lib/data.ts';
import { branchName } from '../../lib/logic.ts';
import { useDemo } from '../../lib/store.ts';

export function ShopNav() {
  const count = Object.values(useDemo().cart).reduce((a, b) => a + b, 0);
  const path = usePathname().replace(/\/?$/, '/');
  const tab = (href: string) => ({ href, 'aria-current': href === path ? ('page' as const) : undefined });
  return (
    <nav className="shop-nav" aria-label="Toko obat">
      <Link className="tab" {...tab('/toko/')}>Obat</Link>
      <Link className="tab" {...tab('/toko/keranjang/')}><span>Keranjang (<span className="num">{count}</span>)</span></Link>
      <Link className="tab" {...tab('/toko/pesanan/')}>Pesanan saya</Link>
      <Link className="btn rx-path" {...tab('/toko/resep/')}>Tebus resep dokter</Link>
    </nav>
  );
}

export type Delivery = Order['delivery'];
export const PICKUP: Delivery = { type: 'Ambil', branchId: BRANCHES[0].id };
export const deliveryText = (d: Delivery) => (d.type === 'Ambil' ? `Ambil di cabang ${branchName(d.branchId)}` : `Diantar ke ${d.address}`);

export function DeliveryFields({ value, onChange }: { value: Delivery; onChange: (d: Delivery) => void }) {
  return (
    <fieldset>
      <legend>Penerimaan</legend>
      <label className="check"><input type="radio" name="kirim" checked={value.type === 'Ambil'} onChange={() => onChange(PICKUP)} /> Ambil di cabang</label>
      <label className="check"><input type="radio" name="kirim" checked={value.type === 'Antar'} onChange={() => onChange({ type: 'Antar', address: '' })} /> Diantar</label>
      {value.type === 'Ambil'
        ? <label>Cabang<select value={value.branchId} onChange={(e) => onChange({ type: 'Ambil', branchId: e.target.value })}>{BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
        : <label>Alamat contoh<textarea rows={2} maxLength={160} value={value.address} onChange={(e) => onChange({ type: 'Antar', address: e.target.value })} placeholder="Jalan Contoh 1, Surabaya" /></label>}
    </fieldset>
  );
}
