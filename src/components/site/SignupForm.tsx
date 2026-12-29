import { FormEvent, useId, useRef, useState } from "react";
import { saveSignup, SignupList } from "@/lib/signups";

export function SignupForm({ list, button }: { list: SignupList; button: string }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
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
      const saved = await saveSignup(field.value, list);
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
      <button className="pill" type="submit" disabled={busy}>{button}</button>
      <p role="status">{note}</p>
    </form>
  );
}
