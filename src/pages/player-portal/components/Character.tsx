import { B } from "../constants";

interface CharacterProps {
  w?: number;
  jersey?: string;
  jColor?: string;
  skin?: string;
  hair?: string;
  animate?: boolean;
}

export function Character({ w = 130, jersey = "00", jColor = B.orange, skin = "#C68642", hair = "#1a0a00", animate = false }: CharacterProps) {
  const H = w * 1.48;
  return (
    <svg width={w} height={H} viewBox="0 0 120 178" fill="none"
      style={{
        filter: `drop-shadow(0 16px 40px ${jColor}66) drop-shadow(0 4px 12px rgba(0,0,0,0.8))`,
        transition: "transform 0.4s cubic-bezier(.34,1.56,.64,1)",
        transform: animate ? "translateY(-8px) scale(1.06)" : "translateY(0) scale(1)",
      }}>
      <ellipse cx="60" cy="174" rx="32" ry="4.5" fill="rgba(0,0,0,0.45)" />
      <rect x="34" y="149" width="23" height="13" rx="6" fill="#0A0A0A" />
      <rect x="63" y="149" width="23" height="13" rx="6" fill="#0A0A0A" />
      <rect x="36" y="149" width="19" height="6" rx="3" fill={jColor} opacity="0.9" />
      <rect x="65" y="149" width="19" height="6" rx="3" fill={jColor} opacity="0.9" />
      <rect x="34" y="155" width="23" height="3" rx="1.5" fill="#1a1a1a" />
      <rect x="63" y="155" width="23" height="3" rx="1.5" fill="#1a1a1a" />
      <rect x="42" y="117" width="14" height="36" rx="7" fill="#101010" />
      <rect x="64" y="117" width="14" height="36" rx="7" fill="#0E0E0E" />
      <rect x="36" y="110" width="48" height="24" rx="8" fill="#161616" />
      <line x1="60" y1="110" x2="60" y2="134" stroke="#222" strokeWidth="1.5" />
      <rect x="36" y="110" width="48" height="6" rx="3" fill={jColor} opacity="0.7" />
      <path d="M27 80 Q25 63 33 56 L45 52 Q50 70 60 72 Q70 70 75 52 L87 56 Q95 63 93 80 L91 118 H29 Z" fill={jColor} />
      <path d="M60 72 Q70 70 75 52 L87 56 Q95 63 93 80 L91 118 H60 Z" fill="rgba(0,0,0,0.22)" />
      <path d="M36 70 Q35 80 37 95" stroke="rgba(255,255,255,0.12)" strokeWidth="4" strokeLinecap="round" />
      <path d="M51 53 Q60 61 69 53" stroke="rgba(255,255,255,0.2)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <text x="44" y="72" fontSize="6" fontWeight="900" fill="rgba(0,0,0,0.4)" fontFamily="Arial Black,Arial">DM</text>
      <text x="60" y="104" textAnchor="middle" fontSize="18" fontWeight="900" fill="rgba(0,0,0,0.7)" fontFamily="Arial Black,Arial">{jersey.slice(0, 2)}</text>
      <path d="M27 80 Q12 89 15 110 Q17 118 25 115 Q29 104 34 92 Z" fill={skin} />
      <path d="M93 80 Q108 89 105 110 Q103 118 95 115 Q91 104 86 92 Z" fill={skin} />
      <circle cx="20" cy="114" r="8.5" fill={skin} />
      <circle cx="100" cy="114" r="8.5" fill={skin} />
      <circle cx="114" cy="114" r="11" fill="#E8722A" />
      <circle cx="114" cy="114" r="11" fill="none" stroke="#6B3A1A" strokeWidth="0.6" />
      <path d="M103 114 Q114 110 125 114" stroke="#6B3A1A" strokeWidth="1.3" fill="none" />
      <path d="M114 103 Q117 114 114 125" stroke="#6B3A1A" strokeWidth="1.3" fill="none" />
      <rect x="54" y="43" width="12" height="14" rx="5" fill={skin} />
      <circle cx="60" cy="34" r="24" fill={skin} />
      <circle cx="68" cy="28" r="14" fill="rgba(0,0,0,0.06)" />
      <path d="M36 24 Q38 7 60 6 Q82 7 84 24 Q80 16 60 15 Q40 16 36 24 Z" fill={hair} />
      <rect x="36" y="22" width="48" height="9" rx="4.5" fill={jColor} opacity="0.95" />
      <line x1="36" y1="26.5" x2="84" y2="26.5" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
      <ellipse cx="36" cy="34" rx="5.5" ry="7.5" fill={skin} />
      <ellipse cx="84" cy="34" rx="5.5" ry="7.5" fill={skin} />
      <ellipse cx="36" cy="34" rx="3" ry="5" fill="rgba(0,0,0,0.08)" />
      <ellipse cx="84" cy="34" rx="3" ry="5" fill="rgba(0,0,0,0.08)" />
      <ellipse cx="51" cy="32" rx="5" ry="5.5" fill="rgba(0,0,0,0.12)" />
      <circle cx="51" cy="33" r="3.2" fill="#111" />
      <circle cx="52.2" cy="31.8" r="1.3" fill="#fff" />
      <ellipse cx="69" cy="32" rx="5" ry="5.5" fill="rgba(0,0,0,0.12)" />
      <circle cx="69" cy="33" r="3.2" fill="#111" />
      <circle cx="70.2" cy="31.8" r="1.3" fill="#fff" />
      <path d="M46 26 Q51 23 56 25" stroke={hair} strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M64 25 Q69 23 74 26" stroke={hair} strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M57.5 39 Q60 44 62.5 39" stroke="rgba(0,0,0,0.18)" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M54 46 Q60 51 66 46" stroke="rgba(0,0,0,0.2)" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}
