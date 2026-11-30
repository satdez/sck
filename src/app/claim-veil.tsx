"use client";

import { ArrowRight, Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Prototype sign-in: any phone number and any 6-digit code pass. Remembered here so a second claim skips it. */
export const AUTH_KEY = "sck-auth";
const CODES = ["+91", "+1", "+44", "+971", "+65", "+61"];
const OTP_LEN = 6;
// the name has landed by ~900ms (see .claim-* in globals.css); the sign-in rises in right after
const AUTH_IN_MS = 900;

export function signedIn() {
  try {
    return !!localStorage.getItem(AUTH_KEY);
  } catch {
    return false;
  }
}

type Step = "claimed" | "phone" | "otp" | "done";

/**
 * Full-screen claim moment: the pill opens to fill the screen in the editor's background, the name lands in the
 * middle, then (first time only) a phone + OTP sign-in, then the editor.
 */
export function ClaimVeil({ slug, clip, needsAuth, onDone, onClose }: { slug: string; clip: string; needsAuth: boolean; onDone: () => void; onClose: () => void }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("claimed");
  const [cc, setCc] = useState(CODES[0]);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  // SMS code autofill only on touch devices: desktop Chrome paints an opaque autofill layer over a
  // `one-time-code` field (even an invisible one), which hid the six boxes as a grey block
  const [smsFill] = useState(() => matchMedia("(pointer: coarse)").matches);
  const phoneRef = useRef<HTMLInputElement>(null);
  const otpRef = useRef<HTMLInputElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  // mount at the pill's shape, then open on the next frame so the clip-path transitions
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
    return () => cancelAnimationFrame(id);
  }, []);

  // signed in already: just the claim moment, then the editor. Otherwise bring in the phone step.
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(
      () => (needsAuth ? setStep("phone") : done.current()),
      needsAuth ? (reduced ? 200 : AUTH_IN_MS) : reduced ? 350 : 1300,
    );
    return () => window.clearTimeout(t);
  }, [needsAuth]);

  useEffect(() => {
    if (step === "phone") phoneRef.current?.focus();
    if (step === "otp") otpRef.current?.focus();
  }, [step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && step !== "done" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, onClose]);

  const verify = (code: string) => {
    if (code.length < OTP_LEN || step === "done") return;
    setStep("done");
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify({ phone: `${cc} ${phone}`, at: Date.now() }));
    } catch {}
    // let the boxes go lime for a beat before the editor takes over
    window.setTimeout(() => done.current(), 450);
  };

  const phoneOk = phone.replace(/\D/g, "").length >= 6;
  const masked = `${cc} ${phone}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Claim ${slug}.sck.bio`}
      className="claim-veil fixed inset-0 z-[100] grid place-items-center overflow-y-auto"
      data-open={open || undefined}
      style={{ clipPath: open ? "inset(0px 0px 0px 0px round 0px)" : clip }}
    >
      {needsAuth && step !== "done" && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="claim-note ui-press absolute top-[max(1rem,env(safe-area-inset-top))] right-4 grid size-10 place-items-center rounded-full text-ui-muted hover:bg-ui-sunken hover:text-ui-ink"
        >
          <X className="size-5" />
        </button>
      )}

      <div className="flex w-full flex-col items-center px-5 text-center">
        <span className="claim-tick grid size-14 place-items-center rounded-full bg-[#96ff43] text-[#0b0b0b] shadow-[inset_0_0_0_1px_rgb(55_113_15/0.35),inset_0_-3px_0_rgb(55_113_15/0.3)]">
          <Check className="size-7" strokeWidth={2.75} />
        </span>
        <p className="claim-name mt-5 max-w-full font-heading text-[clamp(2rem,7vw,4.5rem)] leading-none font-semibold tracking-[-0.04em] [overflow-wrap:anywhere]">
          {slug}
          <span className="opacity-45">.sck.bio</span>
        </p>
        <p className="claim-note mt-4 text-lg font-medium opacity-60">is yours</p>

        {/* reserved height, so the name doesn't jump when the sign-in arrives */}
        <div className={needsAuth ? "mt-10 min-h-[168px] w-full max-w-[380px]" : "hidden"}>
          {step === "phone" && (
            <form
              key="phone"
              className="claim-step flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (phoneOk) setStep("otp");
                else phoneRef.current?.focus();
              }}
            >
              <div className="flex h-14 items-center rounded-2xl bg-ui-panel shadow-[inset_0_0_0_1px_var(--ui-line)] transition-shadow focus-within:shadow-[inset_0_0_0_1px_var(--ui-ink),0_0_0_4px_color-mix(in_oklab,var(--ui-accent)_45%,transparent)]">
                <label className="relative flex h-full shrink-0 items-center border-r border-ui-line pr-2 pl-4 text-[16px] font-semibold">
                  <span className="sr-only">Country code</span>
                  <select value={cc} onChange={(e) => setCc(e.target.value)} className="cursor-pointer appearance-none bg-transparent pr-1 outline-none">
                    {CODES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex h-full min-w-0 flex-1 items-center">
                  <span className="sr-only">Phone number</span>
                  <input
                    ref={phoneRef}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="Phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, "").slice(0, 14))}
                    style={{ outline: "none" }}
                    className="h-full w-full bg-transparent px-3.5 text-[16px] font-semibold tracking-wide placeholder:font-medium placeholder:tracking-normal placeholder:text-ui-muted"
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={!phoneOk}
                className="ui-press inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-[#96ff43] text-[15px] font-semibold text-[#0b0b0b] shadow-[inset_0_0_0_1px_rgb(55_113_15/0.35),inset_0_-2px_0_rgb(55_113_15/0.3)] transition-opacity disabled:opacity-40"
              >
                Continue <ArrowRight className="size-4" />
              </button>
            </form>
          )}

          {(step === "otp" || step === "done") && (
            <div key="otp" className="claim-step flex flex-col items-center gap-4">
              <p className="text-[15px] text-ui-muted">
                Code sent to <span className="font-semibold text-ui-ink">{masked}</span>
                {step === "otp" && (
                  <>
                    {" · "}
                    <button
                      type="button"
                      onClick={() => {
                        setOtp("");
                        setStep("phone");
                      }}
                      className="font-semibold text-ui-ink underline-offset-4 hover:underline"
                    >
                      Change
                    </button>
                  </>
                )}
              </p>
              {/* one real input (paste and SMS autofill work) under six painted boxes */}
              <label className="relative block">
                <span className="sr-only">6-digit code</span>
                <input
                  ref={otpRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete={smsFill ? "one-time-code" : "off"}
                  maxLength={OTP_LEN}
                  value={otp}
                  disabled={step === "done"}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "").slice(0, OTP_LEN);
                    setOtp(v);
                    verify(v);
                  }}
                  className="peer absolute inset-0 z-10 w-full cursor-text opacity-0"
                />
                <span aria-hidden className={`flex gap-2 ${step === "done" ? "claim-ok" : ""}`}>
                  {Array.from({ length: OTP_LEN }, (_, i) => {
                    const active = step === "otp" && i === Math.min(otp.length, OTP_LEN - 1);
                    return (
                      <span
                        key={i}
                        data-active={active || undefined}
                        className="otp-box grid h-14 w-12 place-items-center rounded-xl bg-ui-panel text-2xl font-semibold tabular-nums shadow-[inset_0_0_0_1px_var(--ui-line)]"
                      >
                        {otp[i] ?? ""}
                      </span>
                    );
                  })}
                </span>
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
