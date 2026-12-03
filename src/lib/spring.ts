/**
 * Spring motion, on Apple's model (WWDC23 "Animate with springs"): a spring is a perceptual `duration` and a `bounce`
 * (0 = no overshoot, ~0.15 brisk, ~0.3 noticeably bouncy, above ~0.4 too much for UI). Physically, with mass 1:
 *   stiffness = (2π / duration)²     damping = 4π (1 − bounce) / duration
 *
 * Use the JS springs (Motion) for anything a finger drives or that can be interrupted: they retarget from their current
 * velocity, which a CSS curve can't. The same presets exist as CSS `linear()` curves in globals.css (--spring-*), for
 * fire-and-forget moves (press release, entrances). Keep the two in step: change a preset here, regenerate there.
 */
export function spring(duration: number, bounce = 0) {
  return { type: "spring", stiffness: ((2 * Math.PI) / duration) ** 2, damping: (4 * Math.PI * (1 - bounce)) / duration, mass: 1 } as const;
}

/** SwiftUI's presets, plus a quick one for small controls. */
export const SPRING = {
  /** .smooth: no bounce. The default for anything that just changes state. */
  smooth: spring(0.5, 0),
  /** .snappy: a brisk tail. Selection indicators, tabs, segmented controls. */
  snappy: spring(0.5, 0.15),
  /** .bouncy: only at the end of a gesture or for something that lands (a toast, a badge, a sheet thrown open). */
  bouncy: spring(0.5, 0.3),
  /** small controls (switch knobs, press release) */
  quick: spring(0.3, 0),
} as const;
