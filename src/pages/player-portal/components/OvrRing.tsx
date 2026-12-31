import { B } from "../constants";

interface OvrRingProps {
  val: number;
  size?: number;
}

export function OvrRing({ val, size = 80 }: OvrRingProps) {
  const r = 32, cx = size / 2, cy = size / 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <linearGradient id="oGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={B.orange} />
          <stop offset="100%" stopColor={B.orangeHot} />
        </linearGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={B.xdim} strokeWidth="7" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="url(#oGrad)" strokeWidth="7"
        strokeDasharray={c} strokeDashoffset={c * (1 - val / 99)} strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(.4,0,.2,1)" }} />
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="18" fontWeight="900" fill={B.orange} fontFamily="Arial Black,Arial">{val}</text>
      <text x={cx} y={cy + 9} textAnchor="middle" fontSize="7" fill={B.dim} fontFamily="Arial" letterSpacing="1">OVR</text>
    </svg>
  );
}
