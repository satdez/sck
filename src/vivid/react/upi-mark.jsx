import { useId } from "react";
/** The UPI mark: two rounded, overlapping arrowheads (green behind, orange in front), drawn from the reference. */
export function UpiMark({ size = 18, className }) {
    const id = useId().replace(/:/g, "");
    return (<svg width={(size * 160) / 210} height={size} viewBox="0 0 160 210" className={className} aria-hidden>
      <defs>
        <linearGradient id={`upi-o${id}`} x1="0" y1="0" x2=".35" y2="1">
          <stop offset="0" stopColor="#f6a800"/>
          <stop offset="1" stopColor="#e7740a"/>
        </linearGradient>
      </defs>
      {/* the corners are rounded with a matching stroke, so the shapes keep their exact outline */}
      <path d="M100 8 L151 104 L46 202 Z" fill="#0a8045" stroke="#0a8045" strokeWidth="9" strokeLinejoin="round"/>
      <path d="M61 8 L111 104 L7 200 Z" fill={`url(#upi-o${id})`} stroke={`url(#upi-o${id})`} strokeWidth="9" strokeLinejoin="round"/>
    </svg>);
}
