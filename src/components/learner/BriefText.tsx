/**
 * BriefText — consigne lisible (voir lib/brief.ts) : les choix proposés ressortent en cartes, les livrables en liste,
 * le barème en tableau de points.
 */
import { useMemo } from "react";

import { briefInline, parseBrief, type BriefBlock } from "@/lib/brief";
import { cn } from "@/lib/utils";

function Line({ text }: { text: string }) {
  return (
    <>
      {briefInline(text).map((part, i) =>
        part.kind === "code" ? <code key={i} className="rounded-md bg-surface-sand px-1.5 py-0.5 font-mono text-[0.85em] text-navy">{part.value}</code>
          : part.kind === "bold" ? <strong key={i} className="font-bold">{part.value}</strong>
            : <span key={i}>{part.value}</span>)}
    </>
  );
}

function Block({ b }: { b: BriefBlock }) {
  switch (b.t) {
    case "p": return <p><Line text={b.text} /></p>;
    case "heading": return <h3 className="mt-2 font-heading text-base font-bold text-navy">{b.text}</h3>;
    case "ul": return <ul className="list-disc space-y-1.5 pl-5">{b.items.map((it, i) => <li key={i}><Line text={it} /></li>)}</ul>;
    case "ol": return <ol className="list-decimal space-y-1.5 pl-5 marker:font-bold marker:text-navy">{b.items.map((it, i) => <li key={i}><Line text={it} /></li>)}</ol>;
    case "options":
      return (
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {b.items.map((o) => (
            <li key={o.key} className="flex items-start gap-3 rounded-xl border border-[#D6CEC0] bg-white p-3.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-pill bg-navy text-sm font-bold text-white">{o.key}</span>
              <span className="flex min-w-0 flex-col gap-0.5">
                {o.title && <strong className="font-bold text-navy"><Line text={o.title} /></strong>}
                <span><Line text={o.text} /></span>
              </span>
            </li>
          ))}
        </ul>
      );
    case "scale":
      return (
        <div className="rounded-xl bg-app-bg p-3.5">
          <p className="mb-1.5 font-bold text-navy">{b.label}</p>
          <ul>
            {b.items.map((it, i) => (
              <li key={i} className="flex justify-between gap-4 border-b border-[#E7E0D4] py-1 last:border-b-0">
                <span><Line text={it.label} /></span>
                <span className="shrink-0 font-bold tabular-nums">{it.points} pts</span>
              </li>
            ))}
          </ul>
        </div>
      );
  }
}

export function BriefText({ source, className }: { source: string; className?: string }) {
  const blocks = useMemo(() => parseBrief(source), [source]);
  return (
    <div className={cn("flex min-w-0 flex-col gap-2.5 break-words text-[0.9375rem] leading-relaxed text-ink", className)}>
      {blocks.map((b, i) => <Block key={i} b={b} />)}
    </div>
  );
}
