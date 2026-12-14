import { useId, useRef, useState } from "react";
import { LogIn, X } from "lucide-react";
import { Button } from "./ui.jsx";
import { cleanText } from "../lib/model.js";

const PROFILE_KEY = "sobratsya:demo-profile:v1";

function readProfile() {
  try {
    const value = JSON.parse(window.localStorage.getItem(PROFILE_KEY) ?? "null");
    return value && typeof value.name === "string" && cleanText(value.name) && value.name.length <= 40 ? value : null;
  } catch { return null; }
}

export default function AccountControl() {
  const [profile, setProfile] = useState(readProfile);
  const [name, setName] = useState("");
  const [error, setError] = useState(null);
  const dialog = useRef(null);
  const input = useRef(null);
  const id = useId();

  function open() {
    setName("");
    setError(null);
    dialog.current.showModal();
    input.current?.focus();
  }

  function login(event) {
    event.preventDefault();
    const value = cleanText(name);
    if (!value || value.length > 40) {
      setError("Напиши имя: от 1 до 40 символов.");
      input.current?.focus();
      return;
    }
    try {
      const next = { name: value };
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      setProfile(next);
      setError(null);
      dialog.current.close();
    } catch { setError("Браузер не разрешил сохранить имя. Попробуй ещё раз."); }
  }

  function logout() {
    try {
      window.localStorage.removeItem(PROFILE_KEY);
      setProfile(null);
      setError(null);
    } catch { setError("Не удалось выйти. Проверь настройки хранения данных браузера."); }
  }

  return (
    <div className="account-control">
      {profile ? <><span className="account-name" title={profile.name}>{profile.name}</span><Button variant="ghost" onClick={logout}>Выйти</Button></> : <Button variant="outline" onClick={open}><LogIn size={15} aria-hidden="true" />Войти</Button>}
      {error && profile && <span className="account-error" role="alert">{error}</span>}
      <dialog ref={dialog} className="login-dialog" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}>
        <div className="dialog-heading"><h2 id={`${id}-title`}>Как тебя зовут?</h2><Button size="icon" variant="ghost" onClick={() => dialog.current.close()} aria-label="Закрыть окно входа"><X size={18} aria-hidden="true" /></Button></div>
        <p id={`${id}-description`} className="login-description">Можно указать любое имя. Оно появится рядом со списком поездки.</p>
        <form onSubmit={login} noValidate>
          <label className="field" htmlFor={`${id}-name`}><span>Имя</span><input ref={input} id={`${id}-name`} value={name} maxLength={40} placeholder="Путешественница" autoComplete="off" autoFocus onChange={(event) => { setName(event.target.value); setError(null); }} aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-error` : undefined} required /></label>
          {error && <p id={`${id}-error`} className="form-error" role="alert">{error}</p>}
          <Button className="login-submit" type="submit">Войти</Button>
        </form>
        <p className="login-disclaimer">Учебный вход без пароля и сервера. Имя и список хранятся в этом браузере. Вход не защищает данные и не разделяет их между людьми.</p>
      </dialog>
    </div>
  );
}
