/**
 * Segmented — choix exclusif entre quelques options côte à côte (ex. « Première tentative / Toutes »).
 * Boutons natifs : fonctionne au clavier, l'option active est annoncée (aria-pressed) et se voit sans la couleur (case pleine).
 */
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export function Segmented<T extends string>({
  value, options, onChange, label,
}: { value: T; options: SegmentedOption<T>[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex gap-1 rounded-xl bg-[#ECE6DB] p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[10px] px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
            o.value === value ? "bg-white text-navy shadow-sm" : "text-ink-secondary hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
