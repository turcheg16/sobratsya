export default function Suitcase({ compact = false }) {
  return (
    <svg className={compact ? "suitcase-art compact" : "suitcase-art"} viewBox="0 0 440 350" fill="none" aria-hidden="true">
      <circle cx="225" cy="171" r="139" fill="#e5e8dc" />
      <circle cx="346" cy="66" r="5" fill="#ba704f" />
      <path d="M79 126h14m-7-7v14M351 247h10m-5-5v10" stroke="#8f9d7f" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="227" cy="316" rx="115" ry="12" fill="#d5dacb" />
      <g transform="rotate(-9 227 180)">
        <path d="M202 78V48a10 10 0 0 1 10-10h30a10 10 0 0 1 10 10v30" stroke="#54654b" strokeWidth="7" />
        <rect x="194" y="35" width="66" height="15" rx="7" fill="#35472f" />
        <rect x="149" y="74" width="163" height="226" rx="31" fill="#738663" />
        <rect x="135" y="74" width="163" height="226" rx="31" fill="#99a889" />
        <rect x="150" y="88" width="133" height="198" rx="23" stroke="#b6c1a8" strokeWidth="2" />
        <path d="M176 111v149m39-149v149m39-149v149" stroke="#7f9370" strokeWidth="7" strokeLinecap="round" />
        <rect x="160" y="295" width="17" height="18" rx="6" fill="#35472f" />
        <rect x="257" y="295" width="17" height="18" rx="6" fill="#35472f" />
        <path d="M304 145h5a9 9 0 0 1 9 9v38a9 9 0 0 1-9 9h-5" stroke="#54654b" strokeWidth="7" />
        <g transform="rotate(17 252 167)">
          <rect x="223" y="137" width="62" height="63" rx="5" fill="#faf7e9" />
          <path d="m232 184 16-28 12 18 8-12 10 22H232Z" fill="#ba704f" />
          <circle cx="267" cy="151" r="5" fill="#d4ad66" />
        </g>
        <g transform="rotate(-8 174 230)">
          <circle cx="174" cy="230" r="27" fill="#eacb80" />
          <circle cx="174" cy="230" r="21" stroke="#a17c3f" strokeWidth="1" strokeDasharray="2 3" />
          <path d="m162 231 8 8 16-18" stroke="#695e36" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <g transform="rotate(13 330 244)">
        <rect x="297" y="199" width="63" height="90" rx="7" fill="#ba704f" />
        <path d="M307 199v90" stroke="#a85e3d" strokeWidth="2" />
        <circle cx="331" cy="233" r="14" stroke="#f4dcc0" strokeWidth="1.5" />
        <path d="M317 233h28m-14-14c8 8 8 20 0 28-8-8-8-20 0-28Z" stroke="#f4dcc0" strokeWidth="1.5" />
        <path d="M320 262h22m-18 6h14" stroke="#f4dcc0" strokeWidth="2" strokeLinecap="round" />
      </g>
      <path d="m90 232 25-10-8 25-5-10-12-5Z" fill="#ba704f" />
      <path d="M58 267c16 22 37 23 55 14" stroke="#9ca58b" strokeWidth="1.5" strokeDasharray="4 5" strokeLinecap="round" />
    </svg>
  );
}
