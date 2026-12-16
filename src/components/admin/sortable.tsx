/**
 * sortable.tsx — briques de glisser-déposer du back-office (modules, leçons, ressources), au-dessus de @dnd-kit.
 *
 * Ce fichier ne connaît pas le programme : il fournit un élément triable (avec sa poignée) et une zone de dépôt ; les réglages
 * (capteurs, annonces en français pour les lecteurs d'écran, collisions) sont dans sortableConfig.ts. Qui déplace quoi se décide dans `src/lib/reorder.ts` (fonctions pures testées).
 *
 * Accessibilité : le glisser se fait uniquement par la poignée (les champs de saisie restent utilisables). Au clavier, la poignée
 * reçoit le focus : Espace pour saisir, flèches pour déplacer, Espace pour déposer, Échap pour annuler. Les boutons ▲▼ existants
 * restent en complément.
 */
import type { CSSProperties, ReactNode } from "react";
import { useDroppable } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

interface SortableItemProps {
  id: string;
  /** Sert aux détecteurs de collision (type de l'élément) et aux gestionnaires de dépôt. */
  data?: Record<string, unknown>;
  /** Nom lu par le lecteur d'écran sur la poignée (« Déplacer la leçon … »). */
  handleLabel: string;
  disabled?: boolean;
  className?: string;
  children: (slots: { handle: ReactNode; isDragging: boolean }) => ReactNode;
}

/** Élément triable : fournit sa poignée à ses enfants. L'élément d'origine s'estompe pendant le glisser (l'aperçu suit le pointeur). */
export function SortableItem({ id, data, handleLabel, disabled, className, children }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, data, disabled });
  const style: CSSProperties = { transform: CSS.Translate.toString(transform), transition };

  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      aria-label={handleLabel}
      title="Glisser pour réordonner"
      disabled={disabled}
      className="flex h-10 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded text-ink-secondary hover:bg-app-bg hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-30"
      {...attributes}
      {...listeners}
    >
      <GripVertical className="h-4 w-4" aria-hidden="true" />
    </button>
  );

  return (
    <div ref={setNodeRef} style={style} className={`${className ?? ""} ${isDragging ? "opacity-40" : ""}`}>
      {children({ handle, isDragging })}
    </div>
  );
}

/** Zone de dépôt (ex. en-tête de module, utile pour un module replié ou vide) ; se met en évidence quand on la survole. */
export function DropTarget({ id, data, className, children }: { id: string; data?: Record<string, unknown>; className?: string; children: ReactNode }) {
  // `sortable` : @dnd-kit/sortable lit `data.sortable.containerId` de la cible lors d'un déplacement au clavier
  const { setNodeRef, isOver } = useDroppable({ id, data: { ...data, sortable: { containerId: id } } });
  return (
    <div ref={setNodeRef} className={`${className ?? ""} ${isOver ? "ring-2 ring-inset ring-navy" : ""}`}>
      {children}
    </div>
  );
}
