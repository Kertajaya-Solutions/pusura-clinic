import Link from 'next/link';
import { ARTICLES } from '../../../lib/content.ts';

export const generateStaticParams = () => ARTICLES.map((a) => ({ slug: a.slug }));
export const dynamicParams = false;

export default async function Artikel({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = ARTICLES.findIndex((a) => a.slug === slug);
  const article = ARTICLES[i];
  const next = ARTICLES[(i + 1) % ARTICLES.length];
  return (
    <article>
      <header className={`article-head tone-${article.tone}`}>
        <h1>{article.title}</h1>
        <p>Contoh, perlu ditinjau dokter. Informasi umum, bukan pengganti pemeriksaan.</p>
      </header>
      <div className="reading">
        <div className="reading-text">
          <p className="opening">{article.lead}</p>
          {article.parts.map(([head, texts]) => (
            <section key={head}>
              <h2>{head}</h2>
              {texts.map((t) => <p key={t}>{t}</p>)}
            </section>
          ))}
        </div>
        <aside>
          <Link className={`story tone-${next.tone}`} href={`/blog/${next.slug}/`}>
            <p>Artikel berikutnya</p>
            <h2>{next.title}</h2>
          </Link>
          <p><Link className="btn primary" href={`/booking/?unit=${encodeURIComponent(article.unit)}`}>Booking {article.unit}</Link></p>
          <p><Link href="/blog/">Semua artikel</Link></p>
        </aside>
      </div>
    </article>
  );
}
