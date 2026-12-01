import type { Portfolio, Profile, Section, SectionType } from "@/lib/types";
import { SECTION_META, type Field } from "../schema";

export type Item = Record<string, string | number>;

/** SECTION_META is keyed by type; widen it once so generic sheets can work on any section. */
export type AnyMeta = {
  label: string;
  why: string;
  icon: (typeof SECTION_META)["links"]["icon"];
  fields: Field[];
  single?: boolean;
  blank: () => Item;
  summary: (i: Item) => string;
};
export const metaOf = (t: SectionType) => SECTION_META[t] as unknown as AnyMeta;
export const itemsOf = (s: Section) => s.items as unknown as Item[];

const PROFILE_TEXT = new Set<keyof Profile>(["name", "handle", "bio", "location"]);

/** Writes in-place text edits ("profile.name", "s:<id>.title", "s:<id>.<i>.<key>") into the draft. */
export function applyText(d: Portfolio, path: string, value: string): Portfolio {
  if (path.startsWith("profile.")) {
    const k = path.slice(8) as keyof Profile;
    if (!PROFILE_TEXT.has(k)) return d;
    return { ...d, profile: { ...d.profile, [k]: value } };
  }
  const m = /^s:([^.]+)\.(?:(title)|(\d+)\.(\w+))$/.exec(path);
  if (!m) return d;
  const [, id, title, idx, key] = m;
  return {
    ...d,
    sections: d.sections.map((s) => {
      if (s.id !== id) return s;
      if (title) return { ...s, title: value } as Section;
      const i = Number(idx);
      return { ...s, items: itemsOf(s).map((it, j) => (j === i ? { ...it, [key]: value } : it)) } as unknown as Section;
    }),
  };
}

export function patchSection(d: Portfolio, id: string, fn: (s: Section) => Section): Portfolio {
  return { ...d, sections: d.sections.map((s) => (s.id === id ? fn(s) : s)) };
}

export function setItems(s: Section, items: Item[]): Section {
  return { ...s, items } as unknown as Section;
}

export function moveInArray<T>(arr: T[], from: number, to: number): T[] {
  const next = arr.slice();
  const [x] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(next.length, to)), 0, x);
  return next;
}

export function newSection(type: SectionType): Section {
  const meta = metaOf(type);
  return {
    id: `${type}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    title: meta.label,
    visible: true,
    items: [meta.blank()],
  } as unknown as Section;
}

/** Human label for an in-place path, shown on the keyboard bar. */
export function pathLabel(d: Portfolio, path: string): string {
  if (path.startsWith("profile.")) {
    return { name: "Name", handle: "Handle", bio: "Bio", location: "Location" }[path.slice(8)] ?? "Profile";
  }
  const m = /^s:([^.]+)\.(?:(title)|(\d+)\.(\w+))$/.exec(path);
  const s = m && d.sections.find((x) => x.id === m[1]);
  if (!m || !s) return "Text";
  if (m[2]) return "Section title";
  const f = metaOf(s.type).fields.find((x) => x.key === m[4]);
  return `${s.title} · ${f?.label ?? m[4]}`;
}
