/**
 * FormatTiles — les formats d'une formation (ex. Prompt engineering : Express, Standard, Étalé) avec, pour chacun, le rythme, le public
 * conseillé et les trois tarifs (particulier, early-bird, entreprise). Le format recommandé est mis en couleur. Les données viennent du
 * contenu `page.formations` (bloc `formats`), donc modifiables depuis l'administration.
 */
import { TOP } from "@/components/formations/CohortBars";
import { cn } from "@/lib/utils";
import type { PageFormations } from "@/types/siteContent";

type Formats = NonNullable<PageFormations["formats"]>;

const delay = (ms: number) => ({ ["--d" as string]: ms });

export function FormatTiles({ formats }: { formats: Formats }) {
  const L = formats.labels;
  return (
    <div>
      <p className="reveal max-w-[60ch] text-lg leading-relaxed text-ink-secondary">{formats.intro}</p>
      <ul className="mt-10 grid gap-4 lg:grid-cols-3 lg:items-end lg:gap-6">
        {formats.items.map((f, i) => (
          <li
            key={f.name}
            style={delay(i * 90)}
            className={cn(TOP, "reveal flex flex-col gap-4 p-6 pt-14 lg:p-8 lg:pt-16", f.recommended ? "bg-navy text-white lg:min-h-[480px]" : "bg-surface-sand text-navy lg:min-h-[420px]")}
          >
            <h3 className="font-heading text-2xl font-extrabold leading-tight">{f.name}</h3>
            {f.recommended && <p><span className="rounded-full bg-cta px-3 py-1 text-sm font-bold text-white">{L.recommended}</span></p>}
            <dl className="grid gap-3 text-base">
              <div className="flex flex-col-reverse">
                <dt className={f.recommended ? "text-white/85" : "text-ink-secondary"}>{L.individual}</dt>
                <dd className="font-heading text-[40px] font-extrabold leading-none">{f.individual}</dd>
              </div>
              {f.earlyBird && (
                <div className="flex flex-col-reverse">
                  <dt className={f.recommended ? "text-white/85" : "text-ink-secondary"}>{L.earlyBird}</dt>
                  <dd className={cn("font-heading text-2xl font-extrabold", f.recommended ? "text-cta-on-navy" : "text-cta")}>{f.earlyBird}</dd>
                </div>
              )}
              <div className="flex flex-col-reverse">
                <dt className={f.recommended ? "text-white/85" : "text-ink-secondary"}>{L.company}</dt>
                <dd className="font-heading text-xl font-bold">{f.company}</dd>
              </div>
            </dl>
            <p className={cn("mt-auto text-base font-semibold", f.recommended ? "text-cta-on-navy" : "text-navy")}>{f.schedule}</p>
            <p className={cn("text-base leading-relaxed", f.recommended ? "text-white/90" : "text-ink-secondary")}>
              <span className="font-semibold">{L.forWho} :</span> {f.forWho}
            </p>
          </li>
        ))}
      </ul>
      {formats.note && <p className="reveal mt-6 max-w-3xl text-base text-ink-secondary">{formats.note}</p>}
    </div>
  );
}
