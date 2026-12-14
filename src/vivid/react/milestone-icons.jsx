/** Milestone glyphs, picked by what the milestone is (not its position), so any campaign with any number
 *  of steps gets the right one: the approval step is a post with a tick, every views step is an eye.
 *  24-grid, 2px round strokes, drawn to sit inside the ladder's 32px node. */
export function MilestoneIcon({ views, size = 16 }) {
    return (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {views === 0 ? (<>
          {/* the post (a reel frame) with a tick: your post is approved */}
          <rect x="5" y="2.5" width="14" height="19" rx="3.5"/>
          <path d="M5 7h14"/>
          <path d="M8.8 14l2.2 2.2 4.2-4.5"/>
        </>) : (<>
          <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/>
          <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/>
        </>)}
    </svg>);
}
