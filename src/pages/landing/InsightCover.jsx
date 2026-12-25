/** Drawn cover for each article, in brand colours. Decorative. */
const COVERS = {
  shield: ['#0d3b3b', <g key="a"><path d="M200 34l74 26v56c0 46-32 78-74 94-42-16-74-48-74-94V60z" fill="#f5b324" /><path d="M200 78v58" stroke="#0a2e2e" strokeWidth="16" strokeLinecap="round" /><circle cx="200" cy="164" r="9" fill="#0a2e2e" /></g>],
  slip: ['#f5b324', <g key="b" transform="rotate(-6 200 120)"><path d="M128 26h144v190l-18-12-18 12-18-12-18 12-18-12-18 12-18-12-18 12z" fill="#fff8ea" /><path d="M148 58h60M148 88h104M148 112h104M148 136h104" stroke="#0d3b3b" strokeWidth="7" strokeLinecap="round" opacity="0.35" /><path d="M148 170h52M224 170h28" stroke="#0d3b3b" strokeWidth="11" strokeLinecap="round" /></g>],
  calendar: ['#1d6b66', <g key="c"><rect x="112" y="48" width="176" height="152" rx="14" fill="#fff8ea" /><path d="M112 62a14 14 0 0 1 14-14h148a14 14 0 0 1 14 14v26H112z" fill="#0a2e2e" />{[0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={128 + c * 30} y={102 + r * 30} width="22" height="20" rx="4" fill={r * 5 + c >= 9 ? '#f5b324' : '#cfe0d9'} />))}<path d="M150 36v24M250 36v24" stroke="#f5b324" strokeWidth="9" strokeLinecap="round" /></g>],
}

export default function InsightCover({ kind, className = '' }) {
  const [background, art] = COVERS[kind]
  return <svg viewBox="90 10 220 220" className={`block w-full ${className}`} style={{ background }} aria-hidden>{art}</svg>
}
