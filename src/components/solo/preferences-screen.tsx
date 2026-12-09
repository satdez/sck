"use client";

import { useEffect } from "react";
import { PreferencesPanel } from "../editor/preferences-panel";
import { useUiPrefs } from "../editor/use-ui-prefs";
import { PageHero } from "./page-hero";
import { AppShell } from "./shell";
import { Card } from "./ui";
import { SkinPicker } from "./skin-picker";
import { IconPicker } from "./icon-picker";
import { LayoutPicker } from "./layout-picker";
import { ProCardPicker } from "./pro-card-picker";

/** Tells the app chrome (ChromePrefs) to re-read the saved look right away, in this tab. */
export const UI_PREFS_EVENT = "sck-ui-prefs";

export function PreferencesScreen() {
  const api = useUiPrefs();
  const { prefs } = api;

  // the hook saves to storage in its own effect (which runs first); then the rest of the app picks it up
  useEffect(() => {
    window.dispatchEvent(new Event(UI_PREFS_EVENT));
  }, [prefs]);

  return (
    <AppShell role="creator">
      <div className="flex flex-col gap-8">
        <PageHero title="Preferences" />

        <SkinPicker api={api} />

        <LayoutPicker api={api} />

        <ProCardPicker api={api} />

        <IconPicker api={api} />

        <section className="flex flex-col gap-3">
          <h2 className="ui-eyebrow text-[11px] font-semibold tracking-[0.08em] text-ui-muted uppercase">Fine-tune</h2>
          <Card className="p-4 sm:p-6">
            <PreferencesPanel api={api} />
          </Card>
        </section>
      </div>
    </AppShell>
  );
}
