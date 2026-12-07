import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta } from "@/components/shared/PageParts";
import { Eyebrow } from "@/components/ui/Editorial";
import { Photo } from "@/components/ui/Photo";
import { NEWS, formatDate, newsBySlug } from "@/content/news";

export const dynamicParams = false;
export function generateStaticParams() {
  return NEWS.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const n = newsBySlug((await params).slug);
  return n ? pageMeta(`/novosti/${n.slug}/`, n.title, n.lede.slice(0, 155)) : {};
}

export default async function NewsArticle({ params }: { params: Promise<{ slug: string }> }) {
  const n = newsBySlug((await params).slug);
  if (!n) notFound();
  const others = NEWS.filter((x) => x.slug !== n.slug).slice(0, 3);

  return (
    <main id="sadrzaj" className="bg-paper text-charcoal">
      <article>
        <header className="wrap pb-12 pt-36 md:pb-16 md:pt-48">
          <Eyebrow>
            <Link href="/" className="hit opacity-60 transition-opacity hover:opacity-100">Naslovnica</Link>
            <span aria-hidden="true" className="mx-3 opacity-40">/</span>
            <Link href="/novosti/" className="hit opacity-60 transition-opacity hover:opacity-100">Novosti</Link>
          </Eyebrow>
          {n.date && <p className="label mt-10 text-wheat-deep md:mt-14">{formatDate(n.date)}</p>}
          <h1 className={`${n.date ? "mt-5" : "mt-10 md:mt-14"} max-w-[20ch] font-display text-[2.6rem] leading-[1.04] sm:text-[3.6rem] lg:text-[4.4rem]`}>{n.title}</h1>
        </header>

        <div className="wrap">
          <Photo id={n.cover} ratio="aspect-[4/3] md:aspect-[16/9]" priority sizes="(min-width: 1260px) 1160px, 100vw" />
        </div>

        <div className="wrap py-16 md:py-24">
          <div className="mx-auto max-w-[68ch]">
            <p className="lede text-charcoal/85">{n.lede}</p>
            <div className="mt-8 space-y-6 text-[1.06rem] leading-[1.8] text-charcoal/75">
              {n.body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>

          {n.gallery.length > 0 && (
            <ul className="mt-16 grid grid-cols-1 gap-3 sm:grid-cols-2 md:mt-24" aria-label="Fotografije">
              {n.gallery.map((id) => (
                <li key={id} className="relative aspect-[4/3]">
                  <Photo id={id} fill sizes="(min-width: 640px) 50vw, 100vw" />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-16 border-t border-charcoal/15 pt-8 md:mt-20">
            <Link href="/novosti/" className="text-[12px] uppercase tracking-[0.2em] text-charcoal/60 transition-colors hover:text-charcoal">
              <span aria-hidden="true">←</span> Sve novosti
            </Link>
          </div>
        </div>
      </article>

      {others.length > 0 && (
        <section aria-labelledby="jos-novosti" className="border-t border-charcoal/10 bg-linen">
          <div className="wrap py-16 md:py-24">
            <h2 id="jos-novosti" className="subtitle">Još novosti</h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/novosti/${o.slug}/`} className="group block">
                    <Photo id={o.cover} ratio="aspect-[4/3]" sizes="(min-width: 1024px) 33vw, 50vw" />
                    <h3 className="mt-4 font-display text-[1.4rem] leading-tight group-hover:text-wheat-deep">{o.title}</h3>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
