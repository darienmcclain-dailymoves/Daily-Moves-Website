import { FormEvent, useId, useRef, useState } from "react";
import { saveSignup, SignupList } from "@/lib/signups";

export function SignupForm({ list, button }: { list: SignupList; button: string }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const field = input.current;
    if (!field || busy) return;
    if (!field.value || !field.checkValidity()) {
      setNote("Enter a real email and try again.");
      field.focus();
      return;
    }
    setBusy(true);
    try {
      const saved = await saveSignup(field.value, list, trap.current?.value ?? "");
      setNote(saved ? "You're in. Talk soon." : "Preview only: this email was not saved. Signups get connected before launch.");
      if (saved) field.value = "";
    } catch {
      setNote("That didn't go through. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="signup" onSubmit={submit} noValidate>
      <label className="sr-only" htmlFor={id}>Email</label>
      <input id={id} ref={input} type="email" placeholder="Your email" autoComplete="email" />
      <input ref={trap} name="website" className="sr-only" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="pill" type="submit" disabled={busy}>{button}</button>
      <p role="status">{note || <>By signing up you agree to get emails from Daily Moves. Unsubscribe anytime. <a href="/privacy-policy">Privacy policy</a></>}</p>
    </form>
  );
}
