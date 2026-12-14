import assert from "node:assert/strict";
import { test } from "node:test";
import {
  STORAGE_KEY, readSnapshot, summarize, validateItem, validateTrip,
} from "../src/lib/model.js";

const trip = {
  id: "trip-1",
  name: "Выходные в Петербурге",
  destination: "Санкт-Петербург",
  departureDate: "",
};

test("дата необязательна, а несуществующая дата отклоняется", () => {
  assert.equal(validateTrip(trip), null);
  assert.equal(validateTrip({ ...trip, departureDate: "2028-02-29" }), null);
  assert.equal(validateTrip({ ...trip, departureDate: "2027-02-29" })?.field, "departureDate");
});

test("название и направление поездки обязательны", () => {
  assert.equal(validateTrip({ ...trip, name: "  " })?.field, "name");
  assert.equal(validateTrip({ ...trip, destination: "" })?.field, "destination");
});

test("повтор вещи запрещён независимо от категории, регистра и пробелов", () => {
  const items = [{ name: "Тёплый свитер", category: "clothes" }];
  assert.equal(validateItem("  ТЁПЛЫЙ   СВИТЕР ", "other", items), "Такая вещь уже есть в списке.");
  assert.equal(validateItem("Зарядка", "tech", items), null);
});

test("вещь требует непустого названия и известной категории", () => {
  assert.equal(validateItem("   ", "tech", []), "Напиши, какую вещь взять с собой.");
  assert.equal(validateItem("Зарядка", "unknown", []), "Выбери категорию из списка.");
});

test("прогресс пустого, частично и полностью собранного списка", () => {
  assert.deepEqual(summarize([]), { total: 0, packed: 0, remaining: 0, percent: 0, complete: false });
  assert.deepEqual(summarize([{ packed: true }, { packed: false }, { packed: false }]), {
    total: 3, packed: 1, remaining: 2, percent: 33, complete: false,
  });
  assert.deepEqual(summarize([{ packed: true }]), {
    total: 1, packed: 1, remaining: 0, percent: 100, complete: true,
  });
});

test("сохранённый список читается без потери категории и отметки", () => {
  const snapshot = {
    version: 1,
    trip,
    items: [{
      id: "item-1",
      name: "Паспорт",
      category: "documents",
      packed: true,
      createdAt: "2026-11-11T12:00:00.000Z",
    }],
  };
  const storage = new Map([[STORAGE_KEY, JSON.stringify(snapshot)]]);
  assert.deepEqual(readSnapshot({ getItem: (key) => storage.get(key) }), { snapshot, error: null });
});

test("повреждённое сохранение даёт ошибку и остаётся в хранилище", () => {
  const brokenData = '{"version":1,"trip":null,"items":[{}]}';
  const storage = new Map([[STORAGE_KEY, brokenData]]);
  const result = readSnapshot({
    getItem: (key) => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
    clear: () => storage.clear(),
  });
  assert.equal(result.snapshot, null);
  assert.match(result.error, /Не удалось прочитать сохранённый список/);
  assert.equal(storage.get(STORAGE_KEY), brokenData);
});
