import { test } from "node:test";
import assert from "node:assert/strict";

import {
  attemptSummary, countMissed, errorsFirst, percentLabel, qualityNote, questionHint, questionsToWatch, quizVerdict, thresholdBucket, topWrongChoice,
} from "../../src/lib/quizResults.ts";
import type { AnswerItem, QuestionStat, QuizResults } from "../../src/types/quizResults.type.ts";

const item = (number: number, outcome: AnswerItem["outcome"]): AnswerItem => ({
  questionId: `q${number}`, number, text: `Question ${number}`, outcome, chosenLabel: null, correctLabel: null, explanation: null, questionRemoved: false,
});

const question = (over: Partial<QuestionStat>): QuestionStat => ({
  questionId: "q", text: "Q", removed: false, asked: 10, correct: 5, wrong: 4, unanswered: 1, successRate: 50, lowSample: false,
  flag: null, correctChanged: false, missedBy: [],
  choices: [
    { choiceId: "a", label: "Bonne", count: 5, correct: true, removed: false },
    { choiceId: "b", label: "Piège", count: 4, correct: false, removed: false },
    { choiceId: "c", label: "Autre", count: 1, correct: false, removed: false },
  ],
  ...over,
});

test("errorsFirst met les erreurs avant les réussites, en gardant l'ordre de la tentative", () => {
  const sorted = errorsFirst([item(1, "CORRECT"), item(2, "UNANSWERED"), item(3, "WRONG"), item(4, "WRONG"), item(5, "NOT_GRADED")]);
  assert.deepEqual(sorted.map((i) => i.number), [3, 4, 2, 5, 1]);
});

test("countMissed compte les fausses et les sans réponse", () => {
  assert.equal(countMissed([item(1, "CORRECT"), item(2, "UNANSWERED"), item(3, "WRONG")]), 2);
});

test("attemptSummary accorde au pluriel et gère zéro question", () => {
  assert.equal(attemptSummary(1, 5), "1 bonne réponse sur 5");
  assert.equal(attemptSummary(12, 15), "12 bonnes réponses sur 15");
  assert.equal(attemptSummary(0, 0), "Aucune question notée");
});

test("percentLabel remplace l'inconnu par un tiret", () => {
  assert.equal(percentLabel(null), "—");
  assert.equal(percentLabel(0), "0 %");
});

test("thresholdBucket reste dans les cinq tranches", () => {
  assert.equal(thresholdBucket(0), 0);
  assert.equal(thresholdBucket(50), 2);
  assert.equal(thresholdBucket(70), 3);
  assert.equal(thresholdBucket(100), 4);
});

test("qualityNote : rien d'ajouté pour un détail exact, une explication sinon", () => {
  assert.equal(qualityNote("EXACT"), null);
  assert.match(qualityNote("RECONSTRUCTED") ?? "", /reconstitué/);
  assert.match(qualityNote("UNAVAILABLE") ?? "", /indisponible/);
});

test("topWrongChoice ignore la bonne réponse et les choix jamais choisis", () => {
  assert.equal(topWrongChoice(question({}))?.label, "Piège");
  assert.equal(topWrongChoice(question({ choices: [{ choiceId: "a", label: "Bonne", count: 9, correct: true, removed: false }] })), null);
});

test("questionHint : échantillon trop petit, pas de conclusion", () => {
  const hint = questionHint(question({ asked: 3, lowSample: true }), 5);
  assert.match(hint, /trop peu/);
});

test("questionHint : une mauvaise réponse qui écrase la bonne pointe un corrigé douteux", () => {
  const hint = questionHint(question({ flag: "SUSPECT", correct: 2, wrong: 8, unanswered: 0 }), 5);
  assert.match(hint, /« Piège »/);
  assert.match(hint, /corrigé/);
});

test("questionHint : difficile, facile, normal", () => {
  assert.match(questionHint(question({ flag: "HARD" }), 5), /fausses ou manquantes/);
  assert.match(questionHint(question({ flag: "EASY" }), 5), /Presque tout le monde/);
  assert.match(questionHint(question({ flag: null, wrong: 1, unanswered: 0 }), 5), /rien d'anormal/);
  assert.match(questionHint(question({ asked: 0 }), 5), /pas encore été posée/);
});

const results = (over: Partial<QuizResults>): QuizResults => ({
  quizId: "z", title: "Quiz", passThreshold: 50, basis: "FIRST", sessionId: null, sessionName: null, enrolled: 10, learnersAttempted: 8,
  learnersPassed: 6, averageScore: 60, medianScore: 60, averageAttemptsToPass: 1.2, distribution: [0, 1, 1, 3, 3], questions: [],
  ignoredAttempts: 0, minSample: 5, hardBelow: 50, easyAbove: 95, ...over,
});

test("quizVerdict résume la cohorte et compte les questions à regarder", () => {
  assert.equal(quizVerdict(results({ learnersAttempted: 0, learnersPassed: 0 })), "Personne n'a encore rendu ce quiz.");
  assert.equal(quizVerdict(results({})), "6 apprenants sur 8 ont réussi (75 %).");
  const withWatch = results({ questions: [question({ flag: "HARD" }), question({ flag: "SUSPECT" }), question({ flag: "EASY" })] });
  assert.match(quizVerdict(withWatch), /2 questions à regarder/);
  assert.equal(questionsToWatch(withWatch).length, 2);
});
