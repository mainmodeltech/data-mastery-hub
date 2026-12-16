import { test } from "node:test";
import assert from "node:assert/strict";

import { moveById, moveItem, moveLesson, moveModule, renumber } from "../../src/lib/reorder.ts";
import type { CourseModule, Lesson } from "../../src/types/course.type.ts";

const lesson = (id: string, order = 0): Lesson => ({ id, order, title: id, type: "VIDEO", status: "PUBLISHED", resources: [] });
const mod = (id: string, lessons: string[]): CourseModule => ({ id, order: 0, title: id, lessons: lessons.map((l, i) => lesson(l, i + 1)) });
const ids = (m: CourseModule) => m.lessons.map((l) => l.id);

test("moveItem : déplace vers le bas, vers le haut, et ne modifie pas l'entrée", () => {
  const src = ["a", "b", "c", "d"];
  assert.deepEqual(moveItem(src, 0, 2), ["b", "c", "a", "d"]);
  assert.deepEqual(moveItem(src, 3, 1), ["a", "d", "b", "c"]);
  assert.deepEqual(src, ["a", "b", "c", "d"]);
});

test("moveItem : indices extrêmes ramenés dans les bornes, source invalide sans effet", () => {
  assert.deepEqual(moveItem(["a", "b", "c"], 0, 99), ["b", "c", "a"]);
  assert.deepEqual(moveItem(["a", "b", "c"], 2, -5), ["c", "a", "b"]);
  assert.deepEqual(moveItem(["a", "b"], 5, 0), ["a", "b"]);
  assert.deepEqual(moveItem([], 0, 0), []);
});

test("renumber : numérote de 1 à n", () => {
  assert.deepEqual(renumber([{ order: 9 }, { order: 3 }]).map((x) => x.order), [1, 2]);
});

test("moveModule : réordonne et renumérote ; id inconnu = aucun changement", () => {
  const ms = [mod("m1", []), mod("m2", []), mod("m3", [])];
  const out = moveModule(ms, "m1", "m3");
  assert.deepEqual(out.map((m) => m.id), ["m2", "m3", "m1"]);
  assert.deepEqual(out.map((m) => m.order), [1, 2, 3]);
  assert.deepEqual(moveModule(ms, "zz", "m3").map((m) => m.id), ["m1", "m2", "m3"]);
  assert.deepEqual(moveModule(ms, "m1", "zz").map((m) => m.id), ["m1", "m2", "m3"]);
});

test("moveLesson : dans le même module, la leçon prend la place de la cible", () => {
  const ms = [mod("m1", ["a", "b", "c"])];
  assert.deepEqual(ids(moveLesson(ms, "a", { moduleId: "m1", beforeLessonId: "c" })[0]), ["b", "c", "a"]);
  assert.deepEqual(ids(moveLesson(ms, "c", { moduleId: "m1", beforeLessonId: "a" })[0]), ["c", "a", "b"]);
  assert.deepEqual(moveLesson(ms, "a", { moduleId: "m1", beforeLessonId: "c" })[0].lessons.map((l) => l.order), [1, 2, 3]);
});

test("moveLesson : vers la fin du même module", () => {
  const ms = [mod("m1", ["a", "b", "c"])];
  assert.deepEqual(ids(moveLesson(ms, "a", { moduleId: "m1", beforeLessonId: null })[0]), ["b", "c", "a"]);
});

test("moveLesson : vers un autre module, devant une leçon ; les deux modules sont renumérotés", () => {
  const ms = [mod("m1", ["a", "b"]), mod("m2", ["x", "y"])];
  const out = moveLesson(ms, "a", { moduleId: "m2", beforeLessonId: "y" });
  assert.deepEqual(ids(out[0]), ["b"]);
  assert.deepEqual(ids(out[1]), ["x", "a", "y"]);
  assert.deepEqual(out[0].lessons.map((l) => l.order), [1]);
  assert.deepEqual(out[1].lessons.map((l) => l.order), [1, 2, 3]);
});

test("moveLesson : vers la fin d'un module vide ou non, l'entrée n'est pas modifiée", () => {
  const ms = [mod("m1", ["a"]), mod("m2", [])];
  const out = moveLesson(ms, "a", { moduleId: "m2", beforeLessonId: null });
  assert.deepEqual(ids(out[0]), []);
  assert.deepEqual(ids(out[1]), ["a"]);
  assert.deepEqual(ids(ms[0]), ["a"]);
  assert.deepEqual(ids(ms[1]), []);
});

test("moveLesson : une leçon ou une cible inconnue ne change rien", () => {
  const ms = [mod("m1", ["a", "b"]), mod("m2", ["x"])];
  const same = (out: CourseModule[]) => assert.deepEqual(out.map(ids), [["a", "b"], ["x"]]);
  same(moveLesson(ms, "zz", { moduleId: "m2", beforeLessonId: null }));
  same(moveLesson(ms, "a", { moduleId: "zz", beforeLessonId: null }));
  same(moveLesson(ms, "a", { moduleId: "m2", beforeLessonId: "zz" }));
  same(moveLesson(ms, "a", { moduleId: "m1", beforeLessonId: "zz" }));
});

test("moveLesson : ne perd ni ne duplique aucune leçon", () => {
  const ms = [mod("m1", ["a", "b", "c"]), mod("m2", ["x", "y"]), mod("m3", [])];
  const out = moveLesson(moveLesson(ms, "b", { moduleId: "m3", beforeLessonId: null }), "x", { moduleId: "m1", beforeLessonId: "a" });
  const all = out.flatMap(ids).sort();
  assert.deepEqual(all, ["a", "b", "c", "x", "y"]);
});

test("moveById : réordonne des ressources par identifiant", () => {
  const rs = [{ id: "r1" }, { id: "r2" }, { id: "r3" }];
  assert.deepEqual(moveById(rs, "r1", "r3").map((r) => r.id), ["r2", "r3", "r1"]);
  assert.deepEqual(moveById(rs, "zz", "r3").map((r) => r.id), ["r1", "r2", "r3"]);
});
