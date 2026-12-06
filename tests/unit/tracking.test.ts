import { test } from "node:test";
import assert from "node:assert/strict";

import {
  activityGrid, attemptsPerLearner, durationLabel, filterLearners, funnel, isFrictionLesson, lastSeenLabel,
  lessonCompletionPercent, percentOf, quizPassRate, secondsLabel, segmentCounts, segmentHelp, sortLearners,
} from "../../src/lib/tracking.ts";

type L = Parameters<typeof sortLearners>[0][number] & { subtitle: string | null; startedAt: string | null };

const NOW = new Date("2026-12-06T12:00:00Z").getTime();
const ago = (ms: number) => new Date(NOW - ms).toISOString();
const H = 3_600_000;
const D = 24 * H;

const learner = (name: string, segment: L["segment"], progressPercent: number, lastActivityAt: string | null, subtitle: string | null = null): L => ({
  name, segment, progressPercent, lastActivityAt, subtitle, startedAt: progressPercent > 0 ? ago(10 * D) : null,
});

const cohort: L[] = [
  learner("Awa Ndiaye", "COMPLETED", 100, ago(3 * D), "Banque · CBAO"),
  learner("Moussa Sarr", "ACTIVE", 60, ago(2 * H), "Audit"),
  learner("Fatou Kane", "SLOWING", 40, ago(4 * D), "RH"),
  learner("Ibrahima Ba", "DROPPED", 20, ago(12 * D), "Finance"),
  learner("Aminata Diallo", "NOT_STARTED", 0, null, "Commercial"),
  learner("Élodie Faye", "WAITING", 0, null),
];

test("le décompte par segment inclut les segments vides", () => {
  assert.deepEqual(segmentCounts(cohort), { ACTIVE: 1, SLOWING: 1, DROPPED: 1, NOT_STARTED: 1, WAITING: 1, COMPLETED: 1 });
  assert.deepEqual(segmentCounts([]), { ACTIVE: 0, SLOWING: 0, DROPPED: 0, NOT_STARTED: 0, WAITING: 0, COMPLETED: 0 });
});

test("l'entonnoir va des inscrits à ceux qui ont terminé", () => {
  const steps = funnel(cohort);
  assert.deepEqual(steps.map((s) => s.count), [6, 4, 2, 1]);
  assert.deepEqual(steps.map((s) => s.percent), [100, 67, 33, 17]);
});

test("l'entonnoir d'une cohorte vide ne divise pas par zéro", () => {
  assert.deepEqual(funnel([]).map((s) => s.percent), [0, 0, 0, 0]);
});

test("« à suivre » regroupe à surveiller, décrochés et pas démarrés", () => {
  assert.deepEqual(filterLearners(cohort, "TO_FOLLOW", "").map((l) => l.name), ["Fatou Kane", "Ibrahima Ba", "Aminata Diallo"]);
  assert.equal(filterLearners(cohort, "ALL", "").length, 6);
  assert.deepEqual(filterLearners(cohort, "WAITING", "").map((l) => l.name), ["Élodie Faye"]);
});

test("la recherche ignore accents et casse, et porte aussi sur le poste", () => {
  assert.deepEqual(filterLearners(cohort, "ALL", "elodie").map((l) => l.name), ["Élodie Faye"]);
  assert.deepEqual(filterLearners(cohort, "ALL", "  CBAO ").map((l) => l.name), ["Awa Ndiaye"]);
  assert.deepEqual(filterLearners(cohort, "TO_FOLLOW", "audit"), []);
});

test("le tri par urgence met les décrochés d'abord, le plus silencieux en tête", () => {
  const two = [...cohort, learner("Cheikh Fall", "DROPPED", 30, ago(20 * D))];
  assert.deepEqual(sortLearners(two, "ATTENTION").map((l) => l.name), [
    "Cheikh Fall", "Ibrahima Ba", "Fatou Kane", "Aminata Diallo", "Moussa Sarr", "Élodie Faye", "Awa Ndiaye",
  ]);
});

test("les autres tris", () => {
  assert.deepEqual(sortLearners(cohort, "PROGRESS").map((l) => l.progressPercent), [0, 0, 20, 40, 60, 100]);
  assert.deepEqual(sortLearners(cohort, "LAST_SEEN").map((l) => l.name).slice(0, 3), ["Moussa Sarr", "Awa Ndiaye", "Fatou Kane"]);
  assert.equal(sortLearners(cohort, "NAME")[0].name, "Aminata Diallo");
  assert.equal(cohort[0].name, "Awa Ndiaye", "le tableau d'origine n'est pas modifié");
});

test("dernier passage : formulation lisible à chaque échelle", () => {
  assert.equal(lastSeenLabel(null, NOW), "Jamais vu");
  assert.equal(lastSeenLabel("pas une date", NOW), "Jamais vu");
  assert.equal(lastSeenLabel(ago(30_000), NOW), "À l'instant");
  assert.equal(lastSeenLabel(ago(25 * 60_000), NOW), "Il y a 25 min");
  assert.equal(lastSeenLabel(ago(5 * H), NOW), "Il y a 5 h");
  assert.equal(lastSeenLabel(ago(30 * H), NOW), "Hier");
  assert.equal(lastSeenLabel(ago(5 * D), NOW), "Il y a 5 jours");
  assert.equal(lastSeenLabel(ago(90 * D), NOW), "Il y a 3 mois");
});

test("les seuils affichés sont ceux du serveur", () => {
  assert.equal(durationLabel(48), "2 jours");
  assert.equal(durationLabel(36), "36 h");
  assert.equal(segmentHelp("ACTIVE", 48, 7), "Vu dans les 2 jours.");
  assert.equal(segmentHelp("SLOWING", 48, 7), "Pas vu depuis plus de 2 jours, mais moins de 7 jours.");
  assert.equal(segmentHelp("DROPPED", 48, 10), "Pas vu depuis plus de 10 jours : à relancer.");
});

test("pourcentages : total nul = 0", () => {
  assert.equal(percentOf(1, 3), 33);
  assert.equal(percentOf(0, 0), 0);
  assert.equal(lessonCompletionPercent({ learnersCompleted: 2 }, 4), 50);
});

test("une leçon est un point de friction quand moins de la moitié de ceux qui l'ouvrent la terminent", () => {
  assert.equal(isFrictionLesson({ learnersStarted: 6, learnersCompleted: 2 }), true);
  assert.equal(isFrictionLesson({ learnersStarted: 6, learnersCompleted: 3 }), false);
  assert.equal(isFrictionLesson({ learnersStarted: 2, learnersCompleted: 0 }), false, "trop peu d'apprenants pour conclure");
});

test("statistiques de quiz sans tentative : pas de taux inventé", () => {
  assert.equal(quizPassRate({ learnersAttempted: 0, learnersPassed: 0 }), null);
  assert.equal(quizPassRate({ learnersAttempted: 4, learnersPassed: 3 }), 75);
  assert.equal(attemptsPerLearner({ learnersAttempted: 0, totalAttempts: 0 }), null);
  assert.equal(attemptsPerLearner({ learnersAttempted: 3, totalAttempts: 7 }), 2.3);
});

test("durées en secondes", () => {
  assert.equal(secondsLabel(null), "—");
  assert.equal(secondsLabel(0), "—");
  assert.equal(secondsLabel(45), "45 s");
  assert.equal(secondsLabel(725), "12 min 05 s");
});

test("la grille d'activité couvre 28 jours, le plus ancien d'abord, y compris à cheval sur deux mois", () => {
  const grid = activityGrid(["2026-12-06", "2026-11-20", "2026-01-01"], "2026-12-06");
  assert.equal(grid.length, 28);
  assert.equal(grid[0].date, "2026-11-09");
  assert.equal(grid[27].date, "2026-12-06");
  assert.deepEqual(grid.filter((g) => g.active).map((g) => g.date), ["2026-11-20", "2026-12-06"]);
});
