"use client";

import { Inbox, MessageSquareDashed, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { openThread, useSolo } from "@/lib/solo/store";
import type { Thread } from "@/lib/solo/types";
import { Segmented } from "../editor/ui";
import { AppShell } from "./shell";
import { usePanel } from "./use-panel";
import { useSkin } from "./skins";
import { useSlideOnChange } from "./vivid-motion";
import { ThreadList } from "./thread-list";
import { ThreadView } from "./thread-view";
import { Empty } from "./ui";
import { FolderTabs } from "@/vivid/react/folder-tabs.jsx";

const latest = (t: Thread) => t.messages.at(-1)?.at ?? t.createdAt;

/** Shared two-pane chat screen. Creator sees Inbox + Requests; a brand sees its own chats. */
export function ChatScreen({ viewer }: { viewer: "creator" | "brand" }) {
  const all = useSolo((s) => s.threads);
  const brandSelf = useSolo((s) => s.brandSelf);
  const openId = useSolo((s) => s.open[viewer]);
  const [tab, setTab] = useState<"inbox" | "requests">("inbox");
  const [listOpen, setListOpen] = usePanel("inbox-list");
  // the rail only applies on desktop; phones always get the full list
  const slim = !listOpen;

  const mine = viewer === "brand" ? all.filter((t) => t.brandId === brandSelf) : all;
  const inbox = mine.filter((t) => viewer === "brand" || t.folder === "inbox").sort((a, b) => latest(b) - latest(a));
  const requests = viewer === "creator" ? mine.filter((t) => t.folder === "requests").sort((a, b) => latest(b) - latest(a)) : [];
  const list = tab === "inbox" ? inbox : requests;
  const active = mine.find((t) => t.id === openId) ?? null;
  const activeUnread = active ? active.unread[viewer] : 0;
  // Vivid: the list slides in from the side of the segment you picked (Inbox left, Requests right)
  const listRef = useRef<HTMLDivElement>(null);
  const vivid = useSkin().id === "vivid";
  useSlideOnChange(listRef, tab, tab === "requests" ? 1 : -1, { enabled: vivid, distance: 12, duration: 220, onMove: (n) => n.setAttribute("data-nav", "tab") });

  // Phones (one pane at a time): an open chat is a screen of its own.
  // It gets a history step, so the back gesture / Android back button closes the chat instead of leaving the inbox,
  // and html[data-thread] hides the floating tab bar and corner button over the composer (globals.css), like Messages.
  const pushed = useRef(false);
  const onePane = () => !window.matchMedia("(min-width: 1024px)").matches;
  useEffect(() => {
    const el = document.documentElement;
    if (!active || !onePane()) {
      delete el.dataset.thread;
      return;
    }
    el.dataset.thread = "";
    if (!pushed.current) {
      // same URL, Next's own state kept: the router sees no navigation, the browser gains a step to go back through
      history.pushState(history.state, "", location.href);
      pushed.current = true;
    }
    const onPop = () => {
      if (!pushed.current) return;
      pushed.current = false;
      openThread(viewer, null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [active, viewer]);
  useEffect(() => () => void delete document.documentElement.dataset.thread, []);
  const closeThread = () => {
    if (pushed.current) history.back(); // closes it through onPop, so the extra step is used up
    else openThread(viewer, null);
  };

  // whatever is open counts as read, including messages that arrive while it's open
  useEffect(() => {
    if (active && activeUnread > 0) openThread(viewer, active.id);
  }, [active, activeUnread, viewer]);

  return (
    <AppShell role={viewer} bleed>
      <div className="chat-frame flex h-[calc(100dvh-var(--bar-h)-var(--tabs-h)-env(safe-area-inset-bottom))] min-h-0 md:h-[calc(100dvh-var(--bar-h))]">
        {/* list */}
        <div className={`w-full shrink-0 flex-col border-r border-ui-line transition-[width] duration-200 ease-out lg:flex ${listOpen ? "lg:w-[320px]" : "lg:w-[72px]"} ${active ? "hidden" : "flex"}`}>
          <div className={`chat-head flex items-center justify-between gap-3 pt-4 pb-2 px-4 ${slim ? "lg:justify-center lg:px-0" : ""}`}>
            <h1 className={`font-heading text-2xl font-semibold tracking-tight ${slim ? "lg:sr-only" : ""}`}>{viewer === "creator" ? "Inbox" : "Chats"}</h1>
            <button
              type="button"
              onClick={() => setListOpen(!listOpen)}
              aria-label={listOpen ? "Collapse chat list" : "Expand chat list"}
              title={listOpen ? "Collapse" : "Expand"}
              className="ui-press hidden size-8 place-items-center rounded-lg text-ui-muted hover:bg-ui-sunken hover:text-ui-ink lg:grid"
            >
              {listOpen ? <PanelLeftClose className="size-4" /> : <PanelLeftOpen className="size-4" />}
            </button>
          </div>
          {slim ? (
            <div className="hidden min-h-0 flex-1 overflow-y-auto lg:block">
              <ThreadList compact threads={inbox} viewer={viewer} activeId={openId} onOpen={(id) => openThread(viewer, id)} />
            </div>
          ) : null}
          <div className={`isolate min-h-0 flex-1 flex-col ${slim ? "flex lg:hidden" : "flex"}`}>
          {viewer === "creator" && vivid && (
            // Vivid (DESIGN.md 3.3): folder tabs, each with its own hue, flaring into the tinted list panel below
            <div className="ft-scope sck-ft pt-1" data-hue={tab === "inbox" ? "violet" : "pink"}>
              <FolderTabs
                value={tab}
                onChange={(v: string) => setTab(v as "inbox" | "requests")}
                tabs={[
                  { id: "inbox", label: `Inbox${inbox.filter((t) => t.unread.creator).length ? ` · ${inbox.filter((t) => t.unread.creator).length}` : ""}`, icon: `${process.env.NEXT_PUBLIC_BASE_PATH}/icons/neon/paid-collab.png` },
                  { id: "requests", label: `Requests${requests.length ? ` · ${requests.length}` : ""}`, icon: `${process.env.NEXT_PUBLIC_BASE_PATH}/icons/neon/open-collab.png` },
                ]}
              />
              <div className="ft-panel sck-ft-panel !pb-0">
                {tab === "requests" && <p className="px-1 pb-2 text-[12px] text-pretty text-ui-muted">Brands that aren&apos;t verified yet. Replying accepts them into your inbox.</p>}
              </div>
            </div>
          )}
          {viewer === "creator" && !vivid && (
            <div className="chat-seg px-4 pb-2">
              <Segmented
                id="inbox-tab"
                size="sm"
                value={tab}
                onChange={setTab}
                options={[
                  { value: "inbox", label: <>Inbox{inbox.filter((t) => t.unread.creator).length > 0 && <span className="rounded-full bg-ui-accent px-1.5 text-[10px] font-bold text-ui-accent-ink tabular-nums">{inbox.filter((t) => t.unread.creator).length}</span>}</> },
                  { value: "requests", label: <>Requests{requests.length > 0 && <span className="rounded-full bg-ui-ink/10 px-1.5 text-[10px] font-bold tabular-nums dark:bg-white/15">{requests.length}</span>}</> },
                ]}
              />
              {tab === "requests" && <p className="px-1 pt-2 text-[12px] text-pretty text-ui-muted">Brands that aren&apos;t verified yet. Replying accepts them into your inbox.</p>}
            </div>
          )}
          <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto">
            {list.length ? (
              <ThreadList threads={list} viewer={viewer} activeId={openId} onOpen={(id) => openThread(viewer, id)} />
            ) : (
              <Empty icon={<Inbox className="size-5" />} obj={tab === "requests" ? "megaphone" : "inbox-tray"} title={tab === "requests" ? "No requests" : "No chats yet"} body={viewer === "creator" ? "Brands reach you from the Reach out button on your sck.bio page." : "Reach out to a creator from their sck.bio page."} />
            )}
          </div>
          </div>
        </div>

        {/* thread */}
        <div className={`min-w-0 flex-1 flex-col ${active ? "flex" : "hidden lg:flex"}`}>
          {active ? (
            <ThreadView key={active.id} thread={active} viewer={viewer} onBack={closeThread} />
          ) : (
            <div className="grid flex-1 place-items-center">
              <Empty icon={<MessageSquareDashed className="size-5" />} obj={"speech-balloon"} title="Pick a chat" body="Briefs, drafts and payments all happen inside the chat." />
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
