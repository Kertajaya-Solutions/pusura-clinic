import Link from 'next/link';
import { BRANCHES } from '../../lib/data.ts';
import { Photo } from '../photo.tsx';

export const metadata = { title: 'Tentang · Klinik Pusura (Demo)' };

export default function Tentang() {
  return (
    <>
      <h1 className="page-title">Tentang Pusura</h1>
      <div className="about-top">
        <div className="since tone-green">
          <p className="since-year">Sejak 1984</p>
          <p>Menunggu konfirmasi klien.</p>
          <p>Klinik dengan lima cabang di Surabaya dan Sidoarjo.</p>
        </div>
        <Photo name="rapat" className="wide-photo" eager />
      </div>
      <h2>Lima cabang</h2>
      <ul className="branches">
        {BRANCHES.map((b) => (
          <li key={b.id}>
            <h3>{b.name}</h3>
            <p>{b.address}</p>
            <Link href={`/jadwal/?branch=${b.id}`}>Lihat jadwal {b.name}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
