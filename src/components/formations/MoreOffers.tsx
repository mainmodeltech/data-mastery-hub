/**
 * MoreOffers — le reste de l'offre sur la page des formations : coaching individuel, simulateur PL-300, entreprises et écoles. Chaque tuile
 * reprend les noms et les prix déjà saisis dans le contenu de sa propre page (`page.coaching`, `page.simulateur`, `page.entreprises`) : un prix ne
 * se modifie donc qu'à un seul endroit.
 */
import { Link } from "react-router-dom";

import { TOP } from "@/components/formations/CohortBars";
import { Button } from "@/components/shared";
import { cn } from "@/lib/utils";
import type { PageCoaching, PageEntreprises, PageFormations, PageSimulateur } from "@/types/siteContent";

type More = NonNullable<PageFormations["more"]>;

interface Props {
  more: More;
  coaching?: PageCoaching;
  simulator?: PageSimulateur;
  companies?: PageEntreprises;
}

const delay = (ms: number) => ({ ["--d" as string]: ms });

function Tile({ title, text, cta, href, rows, className, index }: {
  title: string; text: string; cta: string; href: string; rows: { label: string; price: string }[]; className: string; index: number;
}) {
  return (
    <li style={delay(index * 90)} className={cn(TOP, "reveal flex flex-col gap-4 p-6 pt-14 lg:p-8 lg:pt-16", className)}>
      <h3 className="font-heading text-2xl font-extrabold leading-tight">{title}</h3>
      <p className="max-w-[60ch] text-base leading-relaxed opacity-90">{text}</p>
      {rows.length > 0 && (
        <ul className="flex flex-col gap-3">
          {rows.map((r) => (
            <li key={r.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="text-base">{r.label}</span>
              <span className="font-heading text-lg font-bold">{r.price}</span>
            </li>
          ))}
        </ul>
      )}
      <Button asChild variant="primary" shape="pill" size="lg" className="home-press mt-auto w-fit">
        <Link to={href}>{cta}</Link>
      </Button>
    </li>
  );
}

export function MoreOffers({ more, coaching, simulator, companies }: Props) {
  const plan = simulator?.plans.items[0];
  return (
    <ul className="mt-10 grid gap-4 lg:grid-cols-3 lg:gap-6">
      {coaching && (
        <Tile
          index={0}
          title={more.coaching.title}
          text={more.coaching.text}
          cta={more.coaching.cta}
          href="/coaching"
          className="bg-white text-navy"
          rows={coaching.pricing.tiers.map((t) => ({ label: t.name, price: t.price || coaching.pricing.onQuote }))}
        />
      )}
      {simulator && (
        <Tile
          index={1}
          title={more.simulator.title}
          text={more.simulator.text}
          cta={more.simulator.cta}
          href="/simulateur-pl-300"
          className="bg-navy text-white"
          rows={plan ? [{ label: plan.duration, price: plan.price }] : []}
        />
      )}
      {companies && (
        <Tile
          index={2}
          title={more.companies.title}
          text={more.companies.text}
          cta={more.companies.cta}
          href="/entreprises"
          className="bg-white text-navy"
          rows={companies.offers.items.filter((o) => o.price).map((o) => ({ label: o.title, price: o.price as string }))}
        />
      )}
    </ul>
  );
}
