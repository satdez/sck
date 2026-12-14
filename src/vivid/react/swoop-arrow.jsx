/** Arrow with a head that curves inward into the tip (the "→" with swept barbs). `head` drops the shaft. */
export function SwoopArrow({ width = 22, head = false, className }) {
    if (head)
        return (<svg width={width * (8 / 14)} height={width} viewBox="0 0 8 14" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
        <path d="M1.2 1.2L7 7"/>
        <path d="M1.2 12.8L7 7"/>
      </svg>);
    return (<svg width={width} height={width * (14 / 24)} viewBox="0 0 24 14" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M1.5 7H22"/>
      <path d="M16.2 1.2C16.2 4.4 18.4 6.7 22 7"/>
      <path d="M16.2 12.8C16.2 9.6 18.4 7.3 22 7"/>
    </svg>);
}
