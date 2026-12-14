export const STORAGE_KEY = "sobratsya:v1";
export const CATEGORIES = [
  { id: "documents", name: "Документы" },
  { id: "clothes", name: "Одежда" },
  { id: "tech", name: "Техника" },
  { id: "care", name: "Гигиена" },
  { id: "other", name: "Другое" },
];
export const emptySnapshot = () => ({ version: 1, trip: null, items: [] });
const categoryIds = new Set(CATEGORIES.map(({ id }) => id));
export const cleanText = (value) => String(value ?? "").trim().replace(/\s+/g, " ");
export const normalizeName = (value) => cleanText(value).toLocaleLowerCase("ru-RU");

export function validDate(value) {
  if (value === "") return true;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateTrip({ name, destination, departureDate }) {
  if (!cleanText(name)) return { field: "name", message: "Напиши название поездки." };
  if (cleanText(name).length > 60) return { field: "name", message: "Название должно быть не длиннее 60 символов." };
  if (!cleanText(destination)) return { field: "destination", message: "Укажи город или направление." };
  if (cleanText(destination).length > 60) return { field: "destination", message: "Направление должно быть не длиннее 60 символов." };
  if (!validDate(departureDate)) return { field: "departureDate", message: "Проверь дату выезда." };
  return null;
}

export function validateItem(name, category, items) {
  const clean = cleanText(name);
  if (!clean) return "Напиши, какую вещь взять с собой.";
  if (clean.length > 80) return "Название вещи должно быть не длиннее 80 символов.";
  if (!categoryIds.has(category)) return "Выбери категорию из списка.";
  if (items.some((item) => normalizeName(item.name) === normalizeName(clean))) return "Такая вещь уже есть в списке.";
  return null;
}

export function validateSnapshot(data) {
  if (!data || data.version !== 1 || !Array.isArray(data.items)) return false;
  if (data.trip === null) return data.items.length === 0;
  if (!data.trip || typeof data.trip.id !== "string" || typeof data.trip.name !== "string" || typeof data.trip.destination !== "string" || typeof data.trip.departureDate !== "string" || validateTrip(data.trip)) return false;
  const ids = new Set();
  for (const item of data.items) {
    if (!item || typeof item.id !== "string" || ids.has(item.id) || typeof item.name !== "string" || !cleanText(item.name) || item.name.length > 80 || !categoryIds.has(item.category) || typeof item.packed !== "boolean" || typeof item.createdAt !== "string" || Number.isNaN(Date.parse(item.createdAt))) return false;
    ids.add(item.id);
  }
  return true;
}

export function readSnapshot(storage) {
  try {
    const saved = storage.getItem(STORAGE_KEY);
    if (saved === null) return { snapshot: emptySnapshot(), error: null };
    const parsed = JSON.parse(saved);
    if (!validateSnapshot(parsed)) throw new Error("Invalid saved list");
    return { snapshot: parsed, error: null };
  } catch {
    return {
      snapshot: null,
      error: "Не удалось прочитать сохранённый список. Данные не изменены. Попробуй перезагрузить страницу или разрешить браузеру хранить данные этого сайта.",
    };
  }
}

export function summarize(items) {
  const packed = items.filter((item) => item.packed).length;
  return {
    total: items.length,
    packed,
    remaining: items.length - packed,
    percent: items.length ? Math.round(packed / items.length * 100) : 0,
    complete: items.length > 0 && packed === items.length,
  };
}

export function plural(number, forms) {
  const n = Math.abs(number) % 100;
  const last = n % 10;
  return forms[n > 10 && n < 20 ? 2 : last === 1 ? 0 : last > 1 && last < 5 ? 1 : 2];
}

export function departureLabel(value, now = new Date()) {
  if (!value) return "Дата пока не выбрана";
  const date = new Date(`${value}T12:00:00`);
  const days = Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  if (days === 0) return "Выезд сегодня";
  if (days === 1) return "Завтра в путь";
  if (days > 1) return `До поездки ${days} ${plural(days, ["день", "дня", "дней"])}`;
  return "Дата выезда";
}

export function displayDate(value) {
  if (!value) return "Можно решить позже";
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}

export function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
