import type { Notif } from "../types";

interface ToastProps {
  notif: Notif | null;
}

export function PlayerToast({ notif }: ToastProps) {
  if (!notif) return null;
  return (
    <div style={{
      position: "fixed", top: 18, left: "50%", transform: "translateX(-50%)",
      background: "#0E0E0E", border: `1px solid ${notif.color}`, color: notif.color,
      borderRadius: 14, padding: "13px 26px", fontWeight: 800, fontSize: 13, zIndex: 500,
      boxShadow: `0 8px 32px ${notif.color}44`, whiteSpace: "nowrap",
      animation: "slideDown 0.3s cubic-bezier(.34,1.56,.64,1)",
    }}>{notif.msg}</div>
  );
}
