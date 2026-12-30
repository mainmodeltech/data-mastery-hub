/**
 * Photos et vidéos réelles des cohortes, alimentées par le contenu du site.
 * `PhotoWall` : mur de photos gardant leur cadrage d'origine. `ClipGrid` : extraits muets, lus à la demande (rien n'est téléchargé avant).
 */
import type { ClipsBlock, PhotoBlock } from "@/types/siteContent";

const TITLE = "font-heading text-2xl font-extrabold text-navy";

export function PhotoWall({ block }: { block?: PhotoBlock }) {
  if (!block?.items?.length) return null;
  return (
    <section className="px-6 pb-20 lg:px-20">
      <h2 className={TITLE}>{block.title}</h2>
      <div className="mt-8 columns-2 gap-3 md:columns-3 lg:columns-4 lg:gap-4">
        {block.items.map((p) => (
          <img key={p.url} src={p.url} alt={p.alt} loading="lazy" decoding="async" className="mb-3 w-full break-inside-avoid rounded-card lg:mb-4" />
        ))}
      </div>
    </section>
  );
}

export function ClipGrid({ block }: { block?: ClipsBlock }) {
  if (!block?.items?.length) return null;
  const single = block.items.length === 1;
  return (
    <section className="px-6 pb-20 lg:px-20">
      <h2 className={TITLE}>{block.title}</h2>
      {block.description && <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-ink-secondary">{block.description}</p>}
      <div className={single ? "mt-8 max-w-xs" : "mt-8 grid gap-6 md:grid-cols-2"}>
        {block.items.map((v) => (
          <figure key={v.url} className="flex flex-col gap-3">
            <video src={v.url} poster={v.poster} controls muted loop playsInline preload="none" aria-label={v.title} className="w-full rounded-card bg-navy-dark" />
            <figcaption className="text-sm text-ink-secondary">{v.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
