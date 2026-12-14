/** A live hourglass for "Content in review": sand drains top to bottom through a thin stream, then the
 *  glass flips and it starts again. Pure CSS on an inline SVG (styles in campaign.css). */
export function AnimatedHourglass({ size = 16 }) {
    return (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="hg" aria-hidden>
      <g className="hg-glass">
        <path className="hg-sand hg-top" d="M8.3 6.6h7.4c-.6 1.6-1.9 3-3.7 4.5-1.8-1.5-3.1-2.9-3.7-4.5z" fill="currentColor" stroke="none"/>
        <path className="hg-sand hg-bot" d="M8.1 19.6h7.8c-.5-2-2-3.4-3.9-4.4-1.9 1-3.4 2.4-3.9 4.4z" fill="currentColor" stroke="none"/>
        <path className="hg-stream" d="M12 11.6v7.6" strokeWidth={1.2}/>
        <path d="M6 2.5h12M6 21.5h12"/>
        <path d="M7 2.5c0 4.2 2 6.3 5 9.5-3 3.2-5 5.3-5 9.5M17 2.5c0 4.2-2 6.3-5 9.5 3 3.2 5 5.3 5 9.5"/>
      </g>
    </svg>);
}
