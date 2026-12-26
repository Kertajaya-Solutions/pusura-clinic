import Link from 'next/link';
import { ARTICLES } from '../../lib/content.ts';

export const metadata = { title: 'Blog · Klinik Pusura (Demo)' };

export default function Blog() {
  return (
    <>
      <h1 className="page-title">Blog</h1>
      <p className="note">Contoh, perlu ditinjau dokter.</p>
      <ul className="magazine">
        {ARTICLES.map((a) => (
          <li key={a.slug}>
            <Link className={`story tone-${a.tone}`} href={`/blog/${a.slug}/`}>
              <h2>{a.title}</h2>
              <p>{a.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
