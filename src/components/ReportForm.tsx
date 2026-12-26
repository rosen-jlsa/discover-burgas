"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/types/content";

export function ReportForm({ locale }: { locale: Locale }) {
  const isBg = locale === "bg";
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const attempt = useRef<{ key: string; body: string } | null>(null);
  const inFlight = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = event.currentTarget;
    const body = JSON.stringify(Object.fromEntries(new FormData(form)));
    if (attempt.current?.body !== body) attempt.current = { key: crypto.randomUUID(), body };
    inFlight.current = true;
    // Optimistically replace the form with a pending receipt; retain input on failure.
    setState("sending");
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json", "Idempotency-Key": attempt.current.key },
        body,
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) throw new Error("Report rejected");
      attempt.current = null;
      form.reset();
      setState("sent");
    } catch { setState("error"); }
    finally { inFlight.current = false; }
  }

  return <form className="report-form" onSubmit={submit}>
    <fieldset disabled={state === "sending"} hidden={state === "sending"} className="report-fields">
    <label>{isBg ? "Какъв е проблемът?" : "What is the issue?"}<select name="category" defaultValue="map">
      <option value="map">{isBg ? "Карта или навигация" : "Map or navigation"}</option><option value="api">API</option>
      <option value="content">{isBg ? "Съдържание или факт" : "Content or fact"}</option><option value="accessibility">{isBg ? "Достъпност" : "Accessibility"}</option><option value="other">{isBg ? "Друго" : "Other"}</option>
    </select></label>
    <label>{isBg ? "Страница (по желание)" : "Page (optional)"}<input name="page" placeholder="/bg/map" maxLength={300}/></label>
    <label>{isBg ? "Опиши какво се случи" : "Describe what happened"}<textarea name="message" minLength={10} maxLength={2000} required rows={7}/></label>
    <label>{isBg ? "Контакт (по желание)" : "Contact (optional)"}<input name="contact" maxLength={200}/></label>
    <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
    <button className="button" disabled={state === "sending"}>{isBg ? "Изпрати сигнал" : "Send report"}</button>
    </fieldset>
    <p role="status" className={`form-status ${state}`}>{state === "sending" ? (isBg ? "Сигналът се изпраща. Очакваме потвърждение…" : "Sending your report. Awaiting confirmation…") : state === "sent" ? (isBg ? "Благодарим. Сигналът е записан за преглед." : "Thank you. The report is ready for review.") : state === "error" ? (isBg ? "Не успяхме да изпратим сигнала. Опитай отново." : "The report could not be sent. Please try again.") : ""}</p>
  </form>;
}
