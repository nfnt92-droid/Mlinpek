import Link from "next/link";
import { PageHero, Section, pageMeta } from "@/components/shared/PageParts";
import { Photo } from "@/components/ui/Photo";
import { NEWS, formatDate } from "@/content/news";

export const metadata = pageMeta("/novosti/", "Novosti", "Novosti iz Mlinpeka — posjete, investicije, proizvodnja i događaji iz naše kompanije.");

export default function NovostiPage() {
  const [first, ...rest] = NEWS;
  return (
    <main id="sadrzaj">
      <PageHero
        tone="paper"
        label="Novosti"
        title={
          <>
            Novosti <span className="italic text-wheat-deep">iz Mlinpeka.</span>
          </>
        }
        lede={<p>Posjete, investicije, proizvodnja i događaji iz naše kompanije.</p>}
      />

      <Section tone="paper" labelledBy="novosti-lista" className="!pt-0">
        <h2 id="novosti-lista" className="sr-only">Sve novosti</h2>
        {first && (
          <article className="grid gap-8 border-t border-charcoal/15 pt-12 md:grid-cols-12 md:items-center md:gap-10 md:pt-16">
            <Link href={`/novosti/${first.slug}/`} className="group block md:col-span-7" tabIndex={-1} aria-hidden="true">
              <span className="block overflow-hidden">
                <span className="block transition-transform duration-[1.2s] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.03]">
                  <Photo id={first.cover} ratio="aspect-[4/3]" sizes="(min-width: 768px) 58vw, 100vw" priority />
                </span>
              </span>
            </Link>
            <div className="md:col-span-5">
              {first.date && <p className="label text-wheat-deep">{formatDate(first.date)}</p>}
              <h3 className="mt-4 font-display text-[2rem] leading-[1.08] sm:text-[2.5rem]">
                <Link href={`/novosti/${first.slug}/`} className="transition-colors hover:text-wheat-deep">{first.title}</Link>
              </h3>
              <p className="mt-5 line-clamp-5 leading-relaxed text-charcoal/70">{first.lede}</p>
              <Link
                href={`/novosti/${first.slug}/`}
                className="mt-8 inline-flex min-h-12 items-center gap-3 bg-charcoal px-6 text-[12px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-ink"
              >
                Pročitajte više <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        )}

        {rest.length > 0 && (
          <ul className="mt-20 grid gap-x-6 gap-y-14 border-t border-charcoal/15 pt-14 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((n) => (
              <li key={n.slug}>
                <Link href={`/novosti/${n.slug}/`} className="group block">
                  <Photo id={n.cover} ratio="aspect-[4/3]" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                  {n.date && <p className="label mt-5 text-wheat-deep">{formatDate(n.date)}</p>}
                  <h3 className="mt-3 font-display text-[1.5rem] leading-tight group-hover:text-wheat-deep">{n.title}</h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-charcoal/65">{n.lede}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </main>
  );
}
