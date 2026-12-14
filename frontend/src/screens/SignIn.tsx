// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Check } = Icons;

const PRODUCT = "expense tracker-1";

// The one account that exists in this prototype. Any other address shows the
// generic "credentials do not match" path (US-002 / AC-005).
const ACCOUNT_EMAIL = "nadia.keller@fastmail.de";

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mix = (colour, percent) => `color-mix(in srgb, ${colour} ${percent}%, transparent)`;

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState(ACCOUNT_EMAIL);
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState({});
  const [formError, setFormError] = React.useState("");
  const [status, setStatus] = React.useState("idle"); // idle | submitting | done
  const [resetOpen, setResetOpen] = React.useState(false);

  const emailRef = React.useRef(null);
  const passwordRef = React.useRef(null);
  const timers = React.useRef([]);

  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const rule = `2px solid ${brand.primaryColor}`;
  const hairline = `1px solid ${mix(brand.primaryColor, 18)}`;
  const field = { border: rule, borderRadius: brand.radius, height: 44 };
  const busy = status === "submitting";
  const done = status === "done";
  const locked = busy || done;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (locked) return;

    const next = {};
    const trimmed = email.trim();
    if (!trimmed) next.email = "Enter the email address you signed up with.";
    else if (!EMAIL_SHAPE.test(trimmed))
      next.email = "This is missing an @ or a domain. Check for a typo.";
    if (!password) next.password = "Enter your password.";
    else if (password.length < 8)
      next.password = "Passwords on this app are 8 characters or longer.";

    setErrors(next);
    setFormError("");

    if (next.email) {
      emailRef.current && emailRef.current.focus();
      return;
    }
    if (next.password) {
      passwordRef.current && passwordRef.current.focus();
      return;
    }

    setStatus("submitting");
    later(() => {
      if (trimmed.toLowerCase() !== ACCOUNT_EMAIL) {
        setStatus("idle");
        setFormError(
          "That email and password do not match an account. Both are kept as you typed them, so check them and try again.",
        );
        return;
      }
      setStatus("done");
      later(() => navigate("expenses"), 750);
    }, 900);
  };

  const labelClass = "block text-[11px] font-bold uppercase tracking-[0.16em]";
  const linkClass =
    "inline-flex min-h-[44px] items-center text-sm font-bold underline underline-offset-4 outline-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 hover:opacity-70";

  return (
    <div
      className="flex min-h-screen flex-col bg-white"
      style={{
        color: brand.primaryColor,
        fontFamily: brand.fontBody,
        outlineColor: brand.primaryColor,
      }}
    >
      <style>{`
        @keyframes wf-note-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
        .wf-note { animation: wf-note-in 160ms ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .wf-note { animation: none; }
          * { transition-duration: 1ms !important; }
        }
      `}</style>

      <header
        className="flex items-center justify-between gap-4 px-6 py-5 sm:px-10"
        style={{ borderBottom: rule }}
      >
        <p className="text-lg font-bold tracking-tight" style={{ fontFamily: brand.fontHeading }}>
          {PRODUCT}
        </p>
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.18em]"
          style={{ color: brand.neutralColor }}
        >
          Private expense log
        </p>
      </header>

      <div className="grid flex-1 lg:grid-cols-[480px_minmax(0,1fr)]">
        <main
          className="flex flex-col justify-center px-6 py-12 sm:px-10"
          style={{
            borderRight: typeof window !== "undefined" && window.innerWidth >= 1024 ? rule : "none",
          }}
        >
          <h1
            data-wf="b-0-0"
            className="text-4xl font-bold tracking-tight"
            style={{ fontFamily: brand.fontHeading }}
          >
            Sign in
          </h1>
          <p
            data-wf="b-1-0"
            className="mt-3 max-w-[38ch] text-sm leading-relaxed"
            style={{ color: brand.neutralColor }}
          >
            Sign in to see your own expenses, filters and totals.
          </p>

          <form className="mt-10" onSubmit={handleSubmit} noValidate>
            <div data-wf="b-2-0" className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="signin-email" className={labelClass}>
                  Email
                </label>
                <input
                  data-wf="i-2-0-0"
                  id="signin-email"
                  ref={emailRef}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  disabled={locked}
                  aria-invalid={errors.email ? "true" : undefined}
                  aria-describedby={errors.email ? "signin-email-error" : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  className="w-full bg-white px-3 text-sm outline-none transition-colors duration-150 focus:ring-2 disabled:opacity-60"
                  style={{
                    ...field,
                    borderColor: errors.email ? brand.accentColor : brand.primaryColor,
                  }}
                />
                {errors.email ? (
                  <p
                    id="signin-email-error"
                    className="wf-note flex gap-2 text-xs font-semibold"
                    style={{ color: brand.accentColor }}
                  >
                    <Icons.AlertCircle aria-hidden className="mt-px h-3.5 w-3.5 shrink-0" />
                    <span>{errors.email}</span>
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <label htmlFor="signin-password" className={labelClass}>
                  Password
                </label>
                <input
                  data-wf="i-2-0-1"
                  id="signin-password"
                  ref={passwordRef}
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  disabled={locked}
                  aria-invalid={errors.password ? "true" : undefined}
                  aria-describedby={errors.password ? "signin-password-error" : undefined}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                  }}
                  className="w-full bg-white px-3 text-sm outline-none transition-colors duration-150 focus:ring-2 disabled:opacity-60"
                  style={{
                    ...field,
                    borderColor: errors.password ? brand.accentColor : brand.primaryColor,
                  }}
                />
                {errors.password ? (
                  <p
                    id="signin-password-error"
                    className="wf-note flex gap-2 text-xs font-semibold"
                    style={{ color: brand.accentColor }}
                  >
                    <Icons.AlertCircle aria-hidden className="mt-px h-3.5 w-3.5 shrink-0" />
                    <span>{errors.password}</span>
                  </p>
                ) : null}
              </div>
            </div>

            {formError ? (
              <p
                role="alert"
                className="wf-note mt-5 flex gap-2 px-3 py-3 text-xs font-semibold leading-relaxed"
                style={{
                  border: `2px solid ${brand.accentColor}`,
                  borderRadius: brand.radius,
                  color: brand.accentColor,
                }}
              >
                <Icons.AlertCircle aria-hidden className="mt-px h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </p>
            ) : null}

            <button
              data-wf="b-3-0"
              type="submit"
              disabled={locked}
              aria-busy={busy || undefined}
              className="mt-6 h-11 w-full text-sm font-bold uppercase tracking-[0.16em] text-white outline-none transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 hover:opacity-90 active:opacity-100 disabled:opacity-60"
              style={{
                backgroundColor: brand.primaryColor,
                borderRadius: brand.radius,
                outlineColor: brand.primaryColor,
              }}
            >
              {busy ? "Checking your details" : done ? "Opening your expenses" : "Sign in"}
            </button>

            <p role="status" aria-live="polite" className="mt-3 min-h-[20px] text-xs font-semibold">
              {busy ? (
                <span style={{ color: brand.neutralColor }}>Checking your details.</span>
              ) : null}
              {done ? (
                <span className="wf-note inline-flex items-center gap-2">
                  <Icons.CheckCircle aria-hidden className="h-3.5 w-3.5" />
                  Signed in. Taking you to your expense list.
                </span>
              ) : null}
            </p>
          </form>

          <div
            className="mt-8 grid grid-cols-1 gap-x-6 pt-5 sm:grid-cols-2"
            style={{ borderTop: hairline }}
          >
            <button
              data-wf="b-4-0"
              type="button"
              onClick={() => navigate("register")}
              className={linkClass}
              style={{ outlineColor: brand.primaryColor }}
            >
              Create an account
            </button>
            <div className="sm:text-right">
              <button
                data-wf="b-4-1"
                type="button"
                aria-expanded={resetOpen}
                aria-controls="signin-reset-note"
                onClick={() => setResetOpen((open) => !open)}
                className={linkClass}
                style={{ outlineColor: brand.primaryColor }}
              >
                Forgot your password?
              </button>
            </div>
            {resetOpen ? (
              <p
                id="signin-reset-note"
                className="wf-note col-span-full mt-1 max-w-[46ch] text-xs leading-relaxed sm:text-right"
                style={{ color: brand.neutralColor }}
              >
                Type your email in the field above and we will send a reset link to it. The link
                works once and expires after one hour.
              </p>
            ) : null}
          </div>
        </main>

        <section aria-hidden className="hidden lg:block" />
      </div>

      <footer className="px-6 py-4 sm:px-10" style={{ borderTop: rule }}>
        <p className="text-xs" style={{ color: brand.neutralColor }}>
          Your expenses, categories and totals are private to your account. Free to use, no payment
          details asked for.
        </p>
      </footer>
    </div>
  );
}
