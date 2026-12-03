import { test } from "node:test";
import assert from "node:assert/strict";

import {
  formatLiveAt, formatOpensOn, lessonTypeLabel, lockedLessonInfo, opensMessage, shortDuration, type LockedLessonLike,
} from "../../src/lib/lockedProgramme.ts";

const lesson = (over: Partial<LockedLessonLike> = {}): LockedLessonLike => ({ type: "VIDEO", durationSeconds: null, resources: [], ...over });

test("formatOpensOn : jour français, sans décalage de fuseau", () => {
  assert.equal(formatOpensOn("2026-12-05"), "5 décembre 2026");
  assert.equal(formatOpensOn("2026-12-01"), "1 décembre 2026");
  assert.equal(formatOpensOn("2027-01-01"), "1 janvier 2027");
});

test("formatOpensOn : absent ou illisible → chaîne vide", () => {
  assert.equal(formatOpensOn(null), "");
  assert.equal(formatOpensOn(undefined), "");
  assert.equal(formatOpensOn("bientôt"), "");
});

test("formatLiveAt : jour et heure locales du site", () => {
  assert.equal(formatLiveAt("2026-12-10T18:00:00"), "jeudi 10 décembre à 18:00");
  assert.equal(formatLiveAt("2026-12-05T09:30"), "samedi 5 décembre à 09:30");
  assert.equal(formatLiveAt(null), "");
  assert.equal(formatLiveAt("n'importe quoi"), "");
});

test("shortDuration", () => {
  assert.equal(shortDuration(null), "");
  assert.equal(shortDuration(0), "");
  assert.equal(shortDuration(20), "1 min");
  assert.equal(shortDuration(720), "12 min");
  assert.equal(shortDuration(3900), "1 h 05");
  assert.equal(shortDuration(7200), "2 h");
});

test("lessonTypeLabel", () => {
  assert.equal(lessonTypeLabel("VIDEO"), "Vidéo");
  assert.equal(lessonTypeLabel("QUIZ"), "Quiz");
  assert.equal(lessonTypeLabel("LIVE"), "Live");
  assert.equal(lessonTypeLabel("RESOURCE"), "Ressources");
});

test("lockedLessonInfo : vidéo avec durée", () => {
  assert.equal(lockedLessonInfo(lesson({ durationSeconds: 720 })), "Vidéo · 12 min");
  assert.equal(lockedLessonInfo(lesson()), "Vidéo");
});

test("lockedLessonInfo : live avec date, sans durée ajoutée", () => {
  assert.equal(
    lockedLessonInfo(lesson({ type: "LIVE", liveAt: "2026-12-10T18:00:00", durationSeconds: 3600 })),
    "Live · jeudi 10 décembre à 18:00"
  );
  assert.equal(lockedLessonInfo(lesson({ type: "LIVE" })), "Live");
});

test("lockedLessonInfo : quiz et ressources, avec accord du pluriel", () => {
  assert.equal(lockedLessonInfo(lesson({ type: "QUIZ", quiz: { questionCount: 10 } })), "Quiz · 10 questions");
  assert.equal(lockedLessonInfo(lesson({ type: "QUIZ", quiz: { questionCount: 1 } })), "Quiz · 1 question");
  assert.equal(lockedLessonInfo(lesson({ type: "QUIZ", quiz: null })), "Quiz");
  assert.equal(lockedLessonInfo(lesson({ type: "RESOURCE", resources: [{ name: "a.pdf" }, { name: "b.xlsx" }] })), "Ressources · 2 fichiers");
  assert.equal(lockedLessonInfo(lesson({ type: "RESOURCE", resources: [{ name: "a.pdf" }] })), "Ressources · 1 fichier");
});

test("opensMessage : avec et sans date", () => {
  assert.equal(opensMessage("2026-12-05"), "Cette formation démarre le 5 décembre 2026. Le contenu s'ouvrira à cette date.");
  assert.match(opensMessage(null), /pas encore démarré/);
});
