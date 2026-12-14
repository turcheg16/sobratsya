import { useId, useRef, useState } from "react";
import { ArrowRight, Backpack, CalendarDays, Check, CheckCheck, CircleAlert, Compass, Footprints, MapPin, Pencil, Plus, RefreshCw, Shirt, Ticket, Trash2, Undo2, Usb, Waves } from "lucide-react";
import { Button, Checkbox, Progress } from "./components/ui.jsx";
import Suitcase from "./components/Suitcase.jsx";
import AccountControl from "./components/AccountControl.jsx";
import { CATEGORIES, STORAGE_KEY, cleanText, departureLabel, displayDate, makeId, normalizeName, plural, readSnapshot, summarize, validateItem, validateTrip } from "./lib/model.js";

const categoryIcons = { documents: Ticket, clothes: Shirt, tech: Usb, care: Waves, other: Backpack };

function load() {
  try { return readSnapshot(window.localStorage); }
  catch { return { snapshot: null, error: "Браузер не разрешает хранение данных. Разреши его в настройках и попробуй ещё раз." }; }
}

function Brand() {
  return (
    <div className="brand" aria-label="Собраться">
      <span className="brand-mark"><Backpack size={23} strokeWidth={1.8} aria-hidden="true" /></span>
      <span>собраться<span className="brand-dot">.</span></span>
    </div>
  );
}

function TripForm({ onCreate, initialTrip = null, onCancel }) {
  const [form, setForm] = useState(initialTrip ?? { name: "", destination: "", departureDate: "" });
  const [error, setError] = useState(null);
  const id = useId();
  const formRef = useRef(null);

  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(formRef.current));
    const problem = validateTrip(values);
    setError(problem);
    if (problem) {
      formRef.current.elements.namedItem(problem.field)?.focus();
      return;
    }
    onCreate({ id: initialTrip?.id ?? makeId(), name: cleanText(values.name), destination: cleanText(values.destination), departureDate: values.departureDate });
  }

  function field(name, label, props = {}) {
    return (
      <label className="field" htmlFor={`${id}-${name}`}>
        <span>{label}</span>
        <input id={`${id}-${name}`} name={name} value={form[name]} onChange={(event) => { setForm({ ...form, [name]: event.target.value }); if (error?.field === name) setError(null); }} aria-invalid={error?.field === name || undefined} aria-describedby={error?.field === name ? `${id}-error` : undefined} {...props} />
      </label>
    );
  }

  return (
    <div className="onboarding">
      <section className="onboarding-copy" aria-labelledby="welcome-title">
        <div className="eyebrow"><span className="tiny-line" /> ДЛЯ СЛЕДУЮЩЕЙ ПОЕЗДКИ</div>
        <h1 id="welcome-title">Куда <span>едем?</span></h1>
        <p className="intro">Создай поездку, составь список вещей<br className="desktop-break" /> и отмечай всё, что уже в чемодане.</p>
        <form ref={formRef} className="trip-form" onSubmit={submit} noValidate>
          {field("name", "Название поездки", { placeholder: "Выходные в Петербурге", maxLength: 60, autoComplete: "off", required: true })}
          <div className="trip-form-row">
            {field("destination", "Куда", { placeholder: "Санкт-Петербург", maxLength: 60, autoComplete: "off", required: true })}
            {field("departureDate", <>Дата выезда <span className="optional">необязательно</span></>, { type: "date" })}
          </div>
          {error && <p id={`${id}-error`} className="form-error" role="alert">{error.message}</p>}
          <Button type="submit" className="create-trip">{initialTrip ? "Сохранить изменения" : "Создать поездку"} <ArrowRight size={18} aria-hidden="true" /></Button>
          {onCancel && <Button variant="ghost" className="cancel-trip" onClick={onCancel}>Отменить</Button>}
        </form>
      </section>
      <aside className="welcome-visual" aria-label="Что будет в списке">
        <span className="visual-caption"><Compass size={15} aria-hidden="true" /> МЕНЬШЕ СУЕТЫ ПЕРЕД ДОРОГОЙ</span>
        <Suitcase />
        <div className="sample-note"><span className="sample-check"><Check size={15} aria-hidden="true" /></span><div><strong>Всё нужное под рукой</strong><span>Документы, одежда и та самая зарядка</span></div></div>
        <span className="visual-bottom">Твоя поездка. Твой список.</span>
      </aside>
    </div>
  );
}

function AddItemForm({ items, onAdd }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("other");
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const id = useId();

  function submit(event) {
    event.preventDefault();
    const problem = validateItem(name, category, items);
    setError(problem);
    if (problem) { inputRef.current?.focus(); return; }
    if (onAdd({ id: makeId(), name: cleanText(name), category, packed: false, createdAt: new Date().toISOString() })) {
      setName("");
      inputRef.current?.focus();
    }
  }

  return (
    <form className="add-form" onSubmit={submit} noValidate>
      <div className="add-form-fields">
        <div className="item-name-field">
          <label className="sr-only" htmlFor={`${id}-name`}>Название вещи</label>
          <Plus size={18} className="input-plus" aria-hidden="true" />
          <input ref={inputRef} id={`${id}-name`} name="item" placeholder="Что взять с собой?" value={name} maxLength={80} autoComplete="off" required onChange={(event) => { setName(event.target.value); setError(null); }} aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-error` : undefined} />
        </div>
        <label className="sr-only" htmlFor={`${id}-category`}>Категория вещи</label>
        <select id={`${id}-category`} value={category} onChange={(event) => setCategory(event.target.value)}>
          {CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <Button type="submit" className="add-button">Добавить <Plus size={16} aria-hidden="true" /></Button>
      </div>
      {error && <p id={`${id}-error`} className="form-error item-error" role="alert">{error}</p>}
    </form>
  );
}

function ItemRow({ item, onToggle, onDelete }) {
  const id = useId();
  const category = CATEGORIES.find(({ id: categoryId }) => categoryId === item.category);
  return (
    <li className={`item-row ${item.packed ? "item-packed" : ""}`}>
      <Checkbox id={id} checked={item.packed} onCheckedChange={(checked) => onToggle(item.id, checked === true)} aria-label={`${item.packed ? "Вернуть в несобранное" : "Отметить собранным"}: ${item.name}`} />
      <label className="item-label" htmlFor={id}><span>{item.name}</span></label>
      <span className={`category-badge category-${item.category}`}>{category.name}</span>
      <Button variant="ghost" size="icon" className="delete-button" aria-label={`Удалить: ${item.name}`} onClick={() => onDelete(item.id)}><Trash2 size={16} aria-hidden="true" /></Button>
    </li>
  );
}

function PackingList({ items, onAdd, onToggle, onDelete }) {
  const remaining = items.filter((item) => !item.packed);
  const packed = items.filter((item) => item.packed);
  return (
    <section className="list-card" aria-labelledby="list-title">
      <div className="list-card-title"><h2 id="list-title">Список вещей <span className="count-badge">{items.length}</span></h2><span className="list-caption">Ничего не забыть</span></div>
      <AddItemForm items={items} onAdd={onAdd} />
      {items.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon"><Backpack size={29} strokeWidth={1.4} aria-hidden="true" /></span>
          <h3>Чемодан пока пуст</h3><p>Начни с самого нужного.<br />Например, добавь паспорт или зарядку.</p>
        </div>
      ) : (
        <div className="item-groups">
          {remaining.length > 0 && <section aria-label="Нужно собрать"><div className="group-heading"><span>НУЖНО СОБРАТЬ</span><span>{remaining.length}</span></div><ul className="item-list">{remaining.map((item) => <ItemRow key={item.id} item={item} onToggle={onToggle} onDelete={onDelete} />)}</ul></section>}
          {remaining.length === 0 && <div className="complete-banner"><span><CheckCheck size={21} aria-hidden="true" /></span><div><strong>Всё собрано. Можно в путь!</strong><p>Если вспомнишь что-то ещё, добавь в список.</p></div></div>}
          {packed.length > 0 && <section aria-label="Уже в чемодане"><div className="group-heading packed-heading"><span>УЖЕ В ЧЕМОДАНЕ</span><span>{packed.length}</span></div><ul className="item-list">{packed.map((item) => <ItemRow key={item.id} item={item} onToggle={onToggle} onDelete={onDelete} />)}</ul></section>}
        </div>
      )}
      <div className="list-card-bottom"><span className="small-dot" /> Каждый отмеченный пункт приближает поездку</div>
    </section>
  );
}

function TripSummary({ trip, items }) {
  const summary = summarize(items);
  return (
    <aside className="summary-column" aria-label="Поездка и прогресс сборов">
      <section className={`summary-card ${summary.complete ? "summary-complete" : ""}`}>
        <div className="summary-eyebrow"><span>ТВОЙ ЧЕМОДАН</span><Backpack size={17} aria-hidden="true" /></div>
        <Suitcase compact />
        <div className="progress-title"><strong>{summary.percent}<span>%</span></strong><span>{summary.complete ? "Готов к поездке" : "Собрано"}</span></div>
        <Progress value={summary.percent} aria-label="Прогресс сборов" getValueLabel={() => `Собрано ${summary.packed} из ${summary.total}`} />
        <p className="progress-caption">Собрано <strong>{summary.packed} из {summary.total}</strong> {plural(summary.total, ["вещи", "вещей", "вещей"])}</p>
        <div className="ticket-divider"><i /><span /><i /></div>
        <div className="departure"><span className="departure-icon"><CalendarDays size={18} aria-hidden="true" /></span><div><span>{departureLabel(trip.departureDate)}</span><strong>{displayDate(trip.departureDate)}</strong></div></div>
      </section>
      <section className="category-summary" aria-label="Категории вещей"><h3>По категориям</h3>
        {CATEGORIES.map((category) => {
          const group = items.filter((item) => item.category === category.id);
          const Icon = categoryIcons[category.id];
          return <div className="category-summary-row" key={category.id}><span className={`category-symbol category-${category.id}`}><Icon size={16} aria-hidden="true" /></span><span>{category.name}</span><span className="category-ratio">{group.filter((item) => item.packed).length}<span> / {group.length}</span></span></div>;
        })}
        <p className="category-caption">Собрано / всего</p>
      </section>
    </aside>
  );
}

export default function App() {
  const [loaded, setLoaded] = useState(load);
  const [saveError, setSaveError] = useState(null);
  const [deleted, setDeleted] = useState(null);
  const [announcement, setAnnouncement] = useState("");
  const [editingTrip, setEditingTrip] = useState(false);
  const titleRef = useRef(null);
  const { snapshot, error: loadError } = loaded;

  function commit(next) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setLoaded({ snapshot: next, error: null });
      setSaveError(null);
      return true;
    } catch {
      setSaveError("Не удалось сохранить изменение. Список остался прежним. Проверь, разрешено ли хранение данных в браузере, и повтори действие.");
      return false;
    }
  }

  function createTrip(trip) {
    if (commit({ version: 1, trip, items: [] })) {
      setAnnouncement(`Поездка «${trip.name}» создана.`);
      requestAnimationFrame(() => titleRef.current?.focus());
    }
  }

  function updateTrip(trip) {
    if (commit({ ...snapshot, trip })) {
      setEditingTrip(false);
      setAnnouncement("Сведения о поездке обновлены. Список вещей сохранён.");
      requestAnimationFrame(() => titleRef.current?.focus());
    }
  }

  function addItem(item) {
    if (!commit({ ...snapshot, items: [...snapshot.items, item] })) return false;
    if (deleted && normalizeName(deleted.item.name) === normalizeName(item.name)) {
      setDeleted(null);
    }
    setAnnouncement(`Добавлено: ${item.name}.`);
    return true;
  }

  function toggleItem(id, packed) {
    const item = snapshot.items.find((entry) => entry.id === id);
    if (commit({ ...snapshot, items: snapshot.items.map((entry) => entry.id === id ? { ...entry, packed } : entry) })) {
      setAnnouncement(`${item.name}: ${packed ? "в чемодане" : "нужно собрать"}.`);
    }
  }

  function deleteItem(id) {
    const index = snapshot.items.findIndex((item) => item.id === id);
    const item = snapshot.items[index];
    if (commit({ ...snapshot, items: snapshot.items.filter((entry) => entry.id !== id) })) {
      setDeleted({ item, index });
      setAnnouncement(`Удалено: ${item.name}. Можно отменить последнее удаление.`);
    }
  }

  function undoDelete() {
    if (!deleted) return;
    const problem = validateItem(deleted.item.name, deleted.item.category, snapshot.items);
    if (problem) {
      setSaveError(problem);
      return;
    }
    const items = [...snapshot.items];
    items.splice(Math.min(deleted.index, items.length), 0, deleted.item);
    if (commit({ ...snapshot, items })) {
      setAnnouncement(`Восстановлено: ${deleted.item.name}.`);
      setDeleted(null);
    }
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Перейти к списку</a>
      <header className="site-header"><Brand /><div className="header-actions"><span className="header-note"><Footprints size={16} aria-hidden="true" /> В дорогу со спокойной головой</span><AccountControl /></div></header>
      <main id="main" className="main-content">
        {saveError && <div className="error-alert" role="alert"><CircleAlert size={20} aria-hidden="true" /><p>{saveError}</p></div>}
        {loadError ? (
          <section className="load-error"><CircleAlert size={36} aria-hidden="true" /><h1>Не удалось открыть список</h1><p>{loadError}</p><Button onClick={() => setLoaded(load())}><RefreshCw size={17} aria-hidden="true" /> Повторить чтение</Button></section>
        ) : !snapshot.trip || editingTrip ? <TripForm key={editingTrip ? "edit" : "new"} initialTrip={editingTrip ? snapshot.trip : null} onCreate={editingTrip ? updateTrip : createTrip} onCancel={editingTrip ? () => setEditingTrip(false) : undefined} /> : (
          <>
            <section className="trip-heading"><div className="trip-heading-copy"><div className="eyebrow"><span className="tiny-line" /> МОЯ ПОЕЗДКА</div><div className="trip-title-row"><h1 ref={titleRef} tabIndex={-1}>{snapshot.trip.name}</h1><Button variant="ghost" size="icon" onClick={() => { setEditingTrip(true); setSaveError(null); }} aria-label="Изменить поездку"><Pencil size={16} aria-hidden="true" /></Button></div><p className="trip-location"><MapPin size={17} aria-hidden="true" />{snapshot.trip.destination}</p></div><span className={`trip-status ${summarize(snapshot.items).complete ? "status-done" : ""}`}><span className="status-dot" />{summarize(snapshot.items).complete ? "Всё собрано" : "Сборы начались"}</span></section>
            <div className="packing-layout"><PackingList items={snapshot.items} onAdd={addItem} onToggle={toggleItem} onDelete={deleteItem} /><TripSummary trip={snapshot.trip} items={snapshot.items} /></div>
          </>
        )}
      </main>
      <footer className="site-footer"><span>собраться<span className="brand-dot">.</span> и поехать</span><span><span className="small-dot" /> Список хранится в этом браузере</span></footer>
      {deleted && <div className="undo-toast" role="status"><span>Удалено: <strong>{deleted.item.name}</strong></span><Button variant="ghost" onClick={undoDelete}><Undo2 size={16} aria-hidden="true" /> Отменить</Button></div>}
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</span>
    </div>
  );
}
