import { PHOTOS } from '../lib/content.ts';

// Width and height come from the file, so the space is held before it loads. Never drawn larger than the original.
export function Photo({ name, className = '', eager }: { name: keyof typeof PHOTOS; className?: string; eager?: boolean }) {
  const p = PHOTOS[name];
  return <img className={`photo ${className}`} src={p.src} alt={p.alt} width={p.width} height={p.height} loading={eager ? undefined : 'lazy'} />;
}
