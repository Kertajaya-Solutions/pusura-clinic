'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Fragment, useState, type ReactNode } from 'react';
import { resetDemo, useEpoch } from '../lib/store.ts';
import { Icon } from './icons.tsx';
import { Footer } from './footer.tsx';
import { Badge } from './ui.tsx';

// Each role lands on the screen it works in and only gets its own menu. Display only, not real security.
const ROLES = [
  { name: 'Pasien', links: [['/', 'Beranda'], ['/jadwal/', 'Jadwal dokter'], ['/layanan/', 'Layanan'], ['/toko/', 'Toko obat'], ['/promo/', 'Promo'], ['/tentang/', 'Tentang']] },
  { name: 'Pendaftaran', links: [['/erp/pendaftaran/', 'Pendaftaran']] },
  { name: 'Dokter', links: [['/erp/dokter/', 'Ruang periksa']] },
  { name: 'Apotek', links: [['/erp/apotek/', 'Apotek']] },
  { name: 'Manajemen', links: [['/erp/manajemen/', 'Dashboard']] },
  { name: 'Staf apotek (LMS)', links: [['/lms/', 'Pelatihan saya']] },
  { name: 'Atasan (LMS)', links: [['/lms/atasan/', 'Pantauan pelatihan']] },
];
const clean = (p: string) => p.replace(/\/?$/, '/');

export function Shell({ children }: { children: ReactNode }) {
  const path = clean(usePathname());
  const router = useRouter();
  const epoch = useEpoch();
  const role = ROLES.find((r) => r.links.some(([href]) => href === path)) ?? ROLES[0];
  const site = role === ROLES[0]; // the public website: its own header menu and footer
  // the phone menu is open for the path it was opened on, so following a link closes it
  const [menuAt, setMenuAt] = useState('');
  const open = menuAt === path;
  const current = (href: string) => (href === path || (href !== '/' && path.startsWith(href)) ? 'page' : undefined);
  return (
    <>
      <div className="demo-bar">
        <Badge tone="warn" icon="alert">Data contoh</Badge>
        <span className="spacer" />
        <label className="hide-print role">
          <span className="wide">Peran</span>
          <select aria-label="Peran" value={role.name} onChange={(e) => router.push(ROLES.find((r) => r.name === e.target.value)!.links[0][0])}>
            {ROLES.map((r) => <option key={r.name}>{r.name}</option>)}
          </select>
        </label>
        <button className="hide-print" onClick={resetDemo} aria-label="Reset demo"><Icon name="reset" /> <span>Reset<span className="wide"> demo</span></span></button>
      </div>
      <header className="header">
        <div className={path === '/erp/dokter/' ? 'header-wrap full' : 'header-wrap'}>
        {site
          ? <Link className="logo" href="/"><img src="/logo-pusura.png" alt="Klinik Pusura, beranda" width={350} height={80} /></Link>
          : <img src="/logo-pusura.png" alt="Klinik Pusura" width={350} height={80} />}
        <nav id="menu" aria-label="Menu" className={site ? (open ? 'site-menu open' : 'site-menu') : undefined}>
          {role.links.filter(([href]) => href !== '/').map(([href, text]) => (
            <Link key={href} href={href} aria-current={current(href)}>{text}</Link>
          ))}
        </nav>
        {site && (
          <div className="header-actions">
            <Link className="btn" href="/booking/" aria-current={current('/booking/')}>Booking</Link>
            <button className="menu-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setMenuAt(open ? '' : path)}>{open ? 'Tutup' : 'Menu'}</button>
          </div>
        )}
        </div>
      </header>
      {/* A reset remounts the page, so half-filled forms are cleared too. */}
      <main className={path === '/' ? 'bleed site' : site ? 'site' : path === '/erp/dokter/' ? 'bleed app' : path.startsWith('/lms/') ? 'app lms' : 'app'}><Fragment key={epoch}>{children}</Fragment></main>
      {site && <Footer />}
    </>
  );
}
