import Link from 'next/link';
import { BRANCHES } from '../lib/data.ts';

export function Footer() {
  return (
    <footer className="site-footer no-print">
      <div className="site-wrap">
        <img src="/logo-pusura.png" alt="Klinik Pusura" width={350} height={80} />
        <ul>
          {BRANCHES.map((b) => (
            <li key={b.id}>
              <Link href={`/jadwal/?branch=${b.id}`}>{b.name}</Link>
              <p>{b.address}</p>
            </li>
          ))}
          <li><Link className="btn" href="/booking/">Booking sekarang</Link></li>
        </ul>
        <nav aria-label="Lainnya">
          <Link href="/blog/">Blog</Link>
          <Link href="/lowongan/">Lowongan</Link>
          <Link href="/tentang/">Tentang</Link>
          <Link href="/layanan/">Prosedur layanan</Link>
        </nav>
      </div>
    </footer>
  );
}
