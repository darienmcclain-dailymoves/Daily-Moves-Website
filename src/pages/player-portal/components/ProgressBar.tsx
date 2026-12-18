import { B } from "../constants";

interface ProgressBarProps {
  step: number;
  total: number;
}

export function ProgressBar({ step, total }: ProgressBarProps) {
  return (
    <div style={{ display: "flex", gap: 5, marginBottom: 32 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{
          flex: 1, height: 3, borderRadius: 3,
          background: i < step ? B.orange : B.xdim,
          boxShadow: i < step ? `0 0 8px ${B.orange}66` : "none",
          transition: "all 0.4s",
        }} />
      ))}
    </div>
  );
}
