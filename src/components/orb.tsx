"use client";

import { useEffect, useRef, type ComponentType, type CSSProperties } from "react";
// shared light for every orb on the page (synced from packages/vivid)
import { orbLight } from "@/vivid/orb-light.js";

export type OrbHue = "blue" | "pink" | "lime" | "violet" | "cyan" | "orange" | "sun" | "brand";

export type GlyphProps = { weight?: "fill" | "regular" | "bold" | "duotone"; size?: number | string };

export type OrbGlyph = ComponentType<GlyphProps>;

/** Glass lens orb from Vivid (packages/vivid/orb.css). The glyph is a Phosphor icon, drawn filled. */
export function Orb({
  icon: Glyph,
  hue = "blue",
  size = 64,
  label,
  className,
  style,
}: {
  icon: ComponentType<GlyphProps>;
  hue?: OrbHue;
  size?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    orbLight.observe(el);
    return () => orbLight.unobserve(el);
  }, []);
  return (
    <span
      ref={ref}
      className={`v-orb${className ? ` ${className}` : ""}`}
      data-hue={hue}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ "--orb-size": `${size}px`, fontSize: size, ...style } as CSSProperties}
    >
      <span className="v-orb__light" />
      <span className="v-orb__rim" />
      <span className="v-orb__glyph">
        <Glyph weight="fill" size="100%" />
      </span>
    </span>
  );
}
