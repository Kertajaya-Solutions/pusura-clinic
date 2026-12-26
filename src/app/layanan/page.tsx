import { PROCEDURES } from '../../lib/content.ts';
import { Photo } from '../photo.tsx';
import { SuraSays } from '../sura.tsx';

export const metadata = { title: 'Prosedur layanan · Klinik Pusura (Demo)' };

const igd = PROCEDURES.find((p) => p.id === 'igd')!;
const others = PROCEDURES.filter((p) => p !== igd);
const TONES = ['blue', 'green', 'orange', 'pink'];

const Steps = ({ steps }: { steps: string[][] }) => (
  <ol className="steps">
    {steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
  </ol>
);

export default function Layanan() {
  return (
    <>
      <h1 className="page-title">Prosedur layanan</h1>
      <p className="note">Contoh alur, menunggu konfirmasi klien.</p>
      <nav className="jump no-print" aria-label="Daftar layanan">
        {[igd, ...others].map((p) => <a key={p.id} className="btn" href={`#${p.id}`}>{p.name}</a>)}
      </nav>
      <section id={igd.id} className="procedure igd tone-blue">
        <div className="igd-head">
          <div>
            <h2>IGD</h2>
            <p>Keadaan gawat: langsung datang ke klinik.</p>
          </div>
          <Photo name="ambulans" eager />
        </div>
        <Steps steps={igd.steps} />
      </section>
      {others.map((p, i) => (
        <section key={p.id} id={p.id} className={`procedure tone-rule-${TONES[i]}`}>
          <h2>{p.name}</h2>
          {i === 0 && <SuraSays pose="point">Mulai dari sini, lalu ikuti langkahnya.</SuraSays>}
          <Steps steps={p.steps} />
        </section>
      ))}
    </>
  );
}
