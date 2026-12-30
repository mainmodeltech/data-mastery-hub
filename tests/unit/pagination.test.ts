import test from "node:test";
import assert from "node:assert/strict";

import { FETCH_SIZE, fetchAllPages, pageWindow, paginate } from "../../src/lib/pagination.ts";

const items = Array.from({ length: 60 }, (_, i) => i + 1);

test("découpe la liste et indique le total", () => {
  const page = paginate(items, 2, 25);
  assert.deepEqual(page.items, items.slice(50));
  assert.equal(page.totalPages, 3);
  assert.equal(page.total, 60);
});

test("ramène une page hors bornes dans la liste", () => {
  assert.equal(paginate(items, 99, 25).page, 2);
  assert.equal(paginate(items, -1, 25).page, 0);
  assert.deepEqual(paginate([], 4, 25), { items: [], page: 0, totalPages: 1, total: 0 });
});

test("propose les pages utiles, avec des sauts", () => {
  assert.deepEqual(pageWindow(0, 3), [0, 1, 2]);
  assert.deepEqual(pageWindow(0, 9), [0, 1, "gap", 8]);
  assert.deepEqual(pageWindow(5, 12), [0, "gap", 4, 5, 6, "gap", 11]);
  assert.deepEqual(pageWindow(3, 9), [0, 1, 2, 3, 4, "gap", 8]);
});

test("charge toutes les pages du serveur", async () => {
  const asked: [number, number][] = [];
  const all = await fetchAllPages(async (page, size) => {
    asked.push([page, size]);
    return { data: [page * 2, page * 2 + 1], pagination: { totalPages: 3 } };
  });
  assert.deepEqual(all, [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(asked, [[0, FETCH_SIZE], [1, FETCH_SIZE], [2, FETCH_SIZE]]);
});

test("s'arrête à la première réponse sans pagination", async () => {
  assert.deepEqual(await fetchAllPages(async () => ({ data: [1] })), [1]);
  assert.deepEqual(await fetchAllPages(async () => ({ data: null })), []);
});
