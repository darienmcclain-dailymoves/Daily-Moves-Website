import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { SignupForm } from "./SignupForm";

export type Waitlist = "movers" | "journal" | "drops";

const copy: Record<Waitlist, { title: string; text: string; button: string }> = {
  movers: {
    title: "The Movers opens soon.",
    text: "You haven’t arrived. You’re on the way. Leave your email and get in first.",
    button: "Save my spot",
  },
  journal: {
    title: "The journal is almost here.",
    text: "Leave your email and get first access when it drops.",
    button: "Tell me when it drops",
  },
  drops: {
    title: "Hear about the next drop.",
    text: "Leave your email and we’ll tell you when new gear lands.",
    button: "Tell me first",
  },
};

export function WaitlistDialog({ list, onClose }: { list: Waitlist | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (list && box && !box.open) box.showModal();
  }, [list]);

  if (!list) return null;
  const { title, text, button } = copy[list];

  return (
    <dialog
      ref={ref}
      className="waitlist"
      aria-labelledby="waitlist-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
    >
      <button type="button" className="waitlist-close" aria-label="Close" onClick={() => ref.current?.close()}>
        <X size={18} strokeWidth={2.6} />
      </button>
      <h2 id="waitlist-title">{title}</h2>
      <p>{text}</p>
      <SignupForm list={list} button={button} />
    </dialog>
  );
}
