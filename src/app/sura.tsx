import { sura, type Pose } from '../lib/sura.ts';

// Decorative, so hidden from screen readers. Words from Sura are ordinary text beside it.
export function Sura({ pose, size = 96, soft }: { pose: Pose; size?: number; soft?: boolean }) {
  return <svg className={`sura ${pose}`} width={size} height={size} viewBox="0 0 200 200" aria-hidden="true" dangerouslySetInnerHTML={{ __html: sura(pose, { logo: '/logo-pusura.png', soft }) }} />;
}

export function SuraSays({ pose, size, children }: { pose: Pose; size?: number; children: React.ReactNode }) {
  return <div className="sura-says"><Sura pose={pose} size={size} /><p>{children}</p></div>;
}
