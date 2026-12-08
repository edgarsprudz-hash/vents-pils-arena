"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useLanguage } from "../components/LanguageProvider";

export default function ResetPasswordPage() {
  const { language } = useLanguage();
  const ru = language === "ru", lv = language === "lv";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setMessage(ru ? "Сервис авторизации временно недоступен." : lv ? "Autentifikācijas pakalpojums īslaicīgi nav pieejams." : "Authentication is temporarily unavailable.");
      setReady(true);
      return;
    }
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      setReady(true);
      if (error || !data.session) {
        setMessage(ru ? "Ссылка недействительна или срок её действия истёк. Запроси новую ссылку на странице входа." : lv ? "Saite nav derīga vai tās derīguma termiņš ir beidzies. Pieprasi jaunu saiti pieteikšanās lapā." : "This link is invalid or has expired. Request a new link from the sign-in page.");
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (active && event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [ru, lv]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!supabase) return;
    if (password.length < 8) {
      setMessage(ru ? "Пароль должен содержать минимум 8 символов." : lv ? "Parolei jāsatur vismaz 8 rakstzīmes." : "Password must contain at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setMessage(ru ? "Пароли не совпадают." : lv ? "Paroles nesakrīt." : "Passwords do not match.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setMessage(ru ? "Не удалось изменить пароль. Запроси новую ссылку и попробуй ещё раз." : lv ? "Neizdevās nomainīt paroli. Pieprasi jaunu saiti un mēģini vēlreiz." : "Couldn't update the password. Request a new link and try again.");
      return;
    }
    setSuccess(true);
    setPassword("");
    setConfirmPassword("");
    setMessage(ru ? "Пароль успешно изменён. Теперь можно войти в аккаунт." : lv ? "Parole veiksmīgi nomainīta. Tagad vari pieslēgties savam kontam." : "Your password has been updated. You can now sign in.");
    await supabase.auth.signOut();
  }

  return <main className="event">
    <Link href="/">← {ru ? "НА ГЛАВНУЮ" : lv ? "UZ SĀKUMU" : "HOME"}</Link>
    <h2>{ru ? "НОВЫЙ ПАРОЛЬ" : lv ? "JAUNA PAROLE" : "NEW PASSWORD"}<em>.</em></h2>
    {!ready ? <p style={{color:"#aaa"}}>{ru ? "ПРОВЕРКА ССЫЛКИ..." : lv ? "SAITES PĀRBAUDE..." : "VERIFYING LINK..."}</p> : success ? <p role="status">{message}</p> : message ? <p role="status">{message}</p> : <form onSubmit={handleSubmit} style={{display:"grid",gap:14,maxWidth:420}}>
      <p style={{color:"#aaa",fontSize:12,lineHeight:1.7}}>{ru ? "Создай новый пароль для своего аккаунта VENTSPILS ARENA." : lv ? "Izveido jaunu paroli savam VENTSPILS ARENA kontam." : "Create a new password for your VENTSPILS ARENA account."}</p>
      <label>{ru ? "Новый пароль" : lv ? "Jaunā parole" : "New password"}<input required type="password" autoComplete="new-password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} /></label>
      <label>{ru ? "Повтори новый пароль" : lv ? "Atkārto jauno paroli" : "Confirm new password"}<input required type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} /></label>
      <button type="submit" disabled={busy}>{busy ? "..." : (ru ? "СОХРАНИТЬ НОВЫЙ ПАРОЛЬ" : lv ? "SAGLABĀT JAUNO PAROLI" : "SAVE NEW PASSWORD")}</button>
    </form>}
    {success && <p><Link href="/login">{ru ? "ПЕРЕЙТИ КО ВХОДУ" : lv ? "DOTIES UZ PIETEIKŠANOS" : "GO TO SIGN IN"} ↗</Link></p>}
    {!success && message && <p><Link href="/login">{ru ? "ВЕРНУТЬСЯ КО ВХОДУ" : lv ? "ATGRIEZTIES PIE PIETEIKŠANĀS" : "BACK TO SIGN IN"} ↗</Link></p>}
  </main>;
}
