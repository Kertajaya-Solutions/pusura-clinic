import Link from 'next/link';
import { PACKAGES, rupiah } from '../../lib/content.ts';

export const metadata = { title: 'Promo · Klinik Pusura (Demo)' };

export default function Promo() {
  return (
    <>
      <h1 className="page-title">Paket pemeriksaan</h1>
      <p className="note">Contoh paket dan harga. Isi dan harga menunggu konfirmasi klien.</p>
      <ul className="packages">
        {PACKAGES.map((p) => (
          <li key={p.name} className={`tone-${p.tone}`}>
            <h2>{p.name}</h2>
            <ul>{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
            <p className="package-price">{rupiah(p.price)} <small>Contoh</small></p>
            <Link className="btn" href={`/booking/?unit=${encodeURIComponent(p.unit)}`} aria-label={`Booking ${p.name}`}>Booking {p.unit}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
