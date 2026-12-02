"use client";

import { Globe, LoaderCircle } from "lucide-react";
import { Drawer } from "vaul";
import type { Portfolio } from "@/lib/types";

/** What publishing would change on the live page, in plain words. */
export function changesSince(live: Portfolio | null, draft: Portfolio): string[] {
  if (!live) return [];
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const out: string[] = [];
  if (live.slug !== draft.slug) out.push(`Link: ${live.slug}.sck.bio → ${draft.slug}.sck.bio`);
  if (!same(live.profile, draft.profile)) out.push("Profile");
  if (!same(live.theme, draft.theme)) out.push("Theme and layout");

  const before = new Map(live.sections.map((s) => [s.id, s]));
  const after = new Map(draft.sections.map((s) => [s.id, s]));
  const added = draft.sections.filter((s) => !before.has(s.id));
  const removed = live.sections.filter((s) => !after.has(s.id));
  const edited = draft.sections.filter((s) => before.has(s.id) && !same(before.get(s.id), s));
  const kept = (list: Portfolio["sections"], other: Map<string, unknown>) => list.filter((s) => other.has(s.id)).map((s) => s.id).join();
  const reordered = kept(live.sections, after) !== kept(draft.sections, before);

  const names = (l: Portfolio["sections"]) => l.map((s) => s.title || "Untitled").join(", ");
  if (added.length) out.push(`Added: ${names(added)}`);
  if (removed.length) out.push(`Removed: ${names(removed)}`);
  if (edited.length) out.push(`Edited: ${names(edited)}`);
  if (reordered) out.push("Block order");
  return out;
}

/**
 * Publish asks first. The top-bar button sits beside undo/redo, so a slip there only opens this sheet;
 * going live takes a second, deliberate tap at the other end of the screen.
 */
export function PublishSheet({
  open,
  onOpenChange,
  live,
  draft,
  publishing,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  live: Portfolio | null;
  draft: Portfolio;
  publishing: boolean;
  onConfirm: () => void;
}) {
  const changes = changesSince(live, draft);
  const first = !live;
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} repositionInputs={false}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/35" />
        <Drawer.Content className="app fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85dvh] max-w-md flex-col rounded-t-[26px] bg-ui-panel text-ui-ink shadow-[0_-16px_48px_-16px_rgb(0_0_0/0.4),0_0_0_1px_var(--ui-line)] outline-none sm:bottom-6 sm:rounded-[26px]">
          <div className="mx-auto mt-2 h-1.5 w-9 shrink-0 rounded-full bg-ui-line sm:hidden" />
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4">
            <Drawer.Title className="text-[19px] leading-tight font-semibold tracking-tight">{first ? "Put your page live?" : "Publish these changes?"}</Drawer.Title>
            <Drawer.Description className="mt-1 text-sm text-ui-muted">
              {first ? "Anyone with the link will see it." : "Everyone visiting your page sees them straight away."}
            </Drawer.Description>

            <div className="mt-4 flex items-center gap-2.5 rounded-[14px] bg-ui-sunken px-3.5 py-3">
              <Globe className="size-4 shrink-0 text-ui-muted" />
              <span className="min-w-0 truncate text-[15px] font-medium">
                {draft.slug}
                <span className="text-ui-muted">.sck.bio</span>
              </span>
            </div>

            {changes.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold tracking-wide text-ui-muted uppercase">What changes</p>
                <ul className="flex flex-col overflow-hidden rounded-[14px] shadow-[inset_0_0_0_1px_var(--ui-line)]">
                  {changes.map((c) => (
                    <li key={c} className="border-b border-ui-line px-3.5 py-2.5 text-sm [overflow-wrap:anywhere] last:border-b-0">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="flex shrink-0 gap-2 px-5 pt-4" style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="ui-press inline-flex h-12 flex-1 items-center justify-center rounded-[14px] text-[15px] font-semibold shadow-[inset_0_0_0_1px_var(--ui-line)]"
            >
              Not yet
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={publishing}
              className="ui-cta ui-btn ui-btn--primary ui-press inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-[14px] text-[15px] font-semibold disabled:opacity-60"
            >
              {publishing ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" /> Publishing
                </>
              ) : first ? (
                "Publish"
              ) : (
                "Publish changes"
              )}
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
