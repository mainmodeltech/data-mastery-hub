/**
 * sortableConfig.ts — réglages partagés du glisser-déposer (capteurs, annonces vocales, détection de collision).
 * Séparés des composants (sortable.tsx) : un fichier qui mêle composants et fonctions casse le rechargement à chaud.
 */
import {
  KeyboardSensor, PointerSensor, closestCenter, pointerWithin, useSensor, useSensors,
  type Announcements, type CollisionDetection, type DndContextProps, type KeyboardCoordinateGetter, type UniqueIdentifier,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";

/** Capteurs partagés : souris/toucher (après 6 px de déplacement, pour ne pas voler un clic) et clavier. */
export function useSortableSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: typedKeyboardCoordinates }),
  );
}

/** Textes lus par les lecteurs d'écran ; `label` traduit un identifiant en nom lisible (« Module 2 », titre de la leçon…). */
export function sortableAccessibility(label: (id: UniqueIdentifier) => string): DndContextProps["accessibility"] {
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Élément « ${label(active.id)} » saisi.`,
    onDragOver: ({ active, over }) => (over ? `« ${label(active.id)} » est au-dessus de « ${label(over.id)} ».` : undefined),
    onDragEnd: ({ active, over }) => (over ? `« ${label(active.id)} » déposé à la place de « ${label(over.id)} ».` : `« ${label(active.id)} » déposé.`),
    onDragCancel: ({ active }) => `Déplacement de « ${label(active.id)} » annulé.`,
  };
  return {
    announcements,
    screenReaderInstructions: {
      draggable: "Pour déplacer cet élément, appuyez sur Espace, puis utilisez les flèches haut et bas, et Espace pour le déposer. Échap annule.",
    },
  };
}

/** Types de zones sur lesquelles un élément peut se déposer : un module sur un module, une leçon sur une leçon ou un en-tête de module. */
function acceptedTypes(type: unknown): string[] {
  if (type === "module") return ["module"];
  if (type === "lesson") return ["lesson", "module-drop"];
  return typeof type === "string" ? [type] : [];
}

/**
 * Détection de collision par type : sans ce filtre, glisser une leçon au-dessus d'un module entier serait ambigu.
 * `module-drop` est l'en-tête d'un module : y déposer une leçon l'ajoute à la fin (utile pour un module replié ou vide).
 */
export const collisionByType: CollisionDetection = (args) => {
  const accepted = acceptedTypes(args.active.data.current?.type);
  const droppableContainers = args.droppableContainers.filter((c) => accepted.includes(c.data.current?.type));
  const hits = pointerWithin({ ...args, droppableContainers });
  return hits.length ? hits : closestCenter({ ...args, droppableContainers });
};

/**
 * Déplacement au clavier : même filtre que `collisionByType`. Sans lui, la flèche vise la zone la plus proche de n'importe quel type
 * (un module entier, par exemple) : la cible calculée n'est jamais retenue par la détection de collision et l'élément reste sur place.
 */
export const typedKeyboardCoordinates: KeyboardCoordinateGetter = (event, args) => {
  const accepted = acceptedTypes(args.context.active?.data.current?.type);
  const all = args.context.droppableContainers;
  const filtered = {
    getEnabled: () => all.getEnabled().filter((c) => accepted.includes(c.data.current?.type)),
    get: (id: UniqueIdentifier) => all.get(id),
  } as unknown as typeof all;
  return sortableKeyboardCoordinates(event, { ...args, context: { ...args.context, droppableContainers: filtered } });
};
