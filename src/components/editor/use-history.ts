"use client";

import { useCallback, useRef, useState, type SetStateAction } from "react";

/** Changes closer together than this are one step: a typed word, a slider drag. */
const GROUP_MS = 800;
const LIMIT = 50;

/**
 * useState with undo / redo. Every change goes through `set`; bursts of changes are grouped into one step.
 * `replace` swaps the value without making a step (e.g. stamping a publish date).
 */
export function useHistory<T>(init: () => T) {
  const [present, setPresent] = useState(init);
  const cur = useRef(present);
  const past = useRef<T[]>([]);
  const future = useRef<T[]>([]);
  const last = useRef(0);
  // stack depths as state, so the buttons re-render (refs can't be read during render)
  const [depth, setDepth] = useState({ undo: 0, redo: 0 });
  const sync = () => setDepth({ undo: past.current.length, redo: future.current.length });

  const set = useCallback((action: SetStateAction<T>) => {
    const prev = cur.current;
    const next = typeof action === "function" ? (action as (p: T) => T)(prev) : action;
    if (Object.is(next, prev)) return;
    const now = Date.now();
    if (now - last.current > GROUP_MS || !past.current.length) {
      past.current = [...past.current, prev].slice(-LIMIT);
    }
    last.current = now;
    future.current = [];
    cur.current = next;
    setPresent(next);
    sync();
  }, []);

  const replace = useCallback((next: T) => {
    cur.current = next;
    setPresent(next);
  }, []);

  const undo = useCallback(() => {
    const prev = past.current.at(-1);
    if (prev === undefined) return;
    past.current = past.current.slice(0, -1);
    future.current = [cur.current, ...future.current];
    last.current = 0; // the next edit starts a fresh step
    cur.current = prev;
    setPresent(prev);
    sync();
  }, []);

  const redo = useCallback(() => {
    const next = future.current[0];
    if (next === undefined) return;
    future.current = future.current.slice(1);
    past.current = [...past.current, cur.current];
    last.current = 0;
    cur.current = next;
    setPresent(next);
    sync();
  }, []);

  return {
    value: present,
    set,
    replace,
    undo,
    redo,
    canUndo: depth.undo > 0,
    canRedo: depth.redo > 0,
  };
}
