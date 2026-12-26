'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BRANCHES } from '../lib/data.ts';
import { ARTICLES, PACKAGES, rupiah } from '../lib/content.ts';
import { Finder } from './finder.tsx';
import { Photo } from './photo.tsx';
import { Sura } from './sura.tsx';
import { FirstVisit } from './visit.tsx';

// The soft edge between two sections: `from` is the colour above, `to` the colour below.
const Wave = ({ from, to }: { from: string; to: string }) => (
  <svg className="wave" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true" style={{ background: `var(--${from})`, fill: `var(--${to})` }}>
    <path d="M0 40 C150 0 300 0 450 40 C600 80 750 80 900 40 C1050 0 1150 10 1200 30 L1200 80 L0 80 Z" />
  </svg>
);

export default function Beranda() {
  // only one large Sura is ever visible: the welcome one steps aside when the visit one scrolls in, on any screen height
  const [away, setAway] = useState(false);
  useEffect(() => {
    const other = document.querySelector('.visit .sura');
    if (!other) return;
    const seen = new IntersectionObserver(([e]) => setAway(e.isIntersecting));
    seen.observe(other);
    return () => seen.disconnect();
  }, []);

  return (
    <div className="home">
      <section className="welcome">
        <div className="site-wrap">
          <div className="welcome-words">
            <h1>Berani periksa, kami temani.</h1>
            <p className="big-lead">Klinik keluarga, lima cabang di Surabaya dan Sidoarjo.</p>
          </div>
          <div className="picture">
            <figure><Photo name="anak" eager /></figure>
            <div className={away ? 'picture-sura away' : 'picture-sura'}><Sura pose="greet" size={340} soft /></div>
          </div>
          <ul className="doors">
            <li><a className="door soft-blue" href="#booking"><strong>Saya mau periksa</strong><span>Pilih dokter dan jam</span></a></li>
            <li><a className="door soft-green" href="#anak"><strong>Untuk anak saya</strong><span>Kunjungan pertama</span></a></li>
            <li><Link className="door door-urgent" href="/layanan/#igd"><strong>Gawat darurat</strong><span>IGD: langsung datang ke klinik</span></Link></li>
          </ul>
        </div>
      </section>

      <Wave from="warm-paper" to="tint-green" />
      <section id="anak" className="band band-green">
        <div className="site-wrap">
          <h2>Kunjungan pertama bersama Sura</h2>
          <p className="big-lead">Ketuk tiap langkah bersama anak Anda.</p>
          <FirstVisit />
        </div>
      </section>
      <Wave from="tint-green" to="warm-paper" />

      <section id="booking" className="band booking-band">
        <div className="site-wrap">
          <h2>Kalau sudah siap</h2>
          <p className="big-lead">Pilih jam yang cocok. Petugas akan mengonfirmasi.</p>
          <Finder />
        </div>
      </section>

      <Wave from="warm-paper" to="tint-blue" />
      <section className="band band-blue">
        <div className="site-wrap">
          <h2>Yang bisa kami bantu</h2>
          <ul className="help">
            <li><Link href="/layanan/"><Photo name="bedah" /><h3>Prosedur layanan</h3><p>Rawat jalan, IGD, farmasi, hemodialisa, dan ICU.</p></Link></li>
            <li><Link className="soft-orange" href="/promo/"><h3>{PACKAGES[0].name}</h3><p className="help-price">{rupiah(PACKAGES[0].price)} <small>Contoh</small></p><p>{PACKAGES[0].items.join(', ')}.</p></Link></li>
            <li><Link className="soft-pink" href="/toko/"><h3>Toko obat</h3><p className="help-price">Ambil atau diantar</p><p>Beli obat tanpa resep, atau tebus resep dari dokter Pusura.</p></Link></li>
          </ul>

          <div className="near">
            <figure><Photo name="rapat" /></figure>
            <div>
              <h2>Dekat dari rumah</h2>
              <ul className="near-list">
                {BRANCHES.map((b) => <li key={b.id}><Link href={`/jadwal/?branch=${b.id}`}><strong>{b.name}</strong><span>{b.address}</span></Link></li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <Wave from="tint-blue" to="warm-paper" />

      <section className="band">
        <div className="site-wrap">
          <h2>Bacaan untuk keluarga</h2>
          <ul className="reads">
            {ARTICLES.map((a) => <li key={a.slug}><Link className={`soft-${a.tone}`} href={`/blog/${a.slug}/`}><h3>{a.title}</h3><p>{a.summary}</p></Link></li>)}
          </ul>
          <p><Link href="/blog/">Semua artikel</Link>, atau lihat <Link href="/lowongan/">lowongan kerja</Link>.</p>
        </div>
      </section>
    </div>
  );
}
