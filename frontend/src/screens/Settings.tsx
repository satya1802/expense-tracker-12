// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { clearSessionToken } from "@/lib/api";

const { Button, Card, Input, Label, Select, Avatar } = UI;

const { Check, X, Settings, Clock, Trash, AlertCircle } = Icons;

const CURRENCIES = [
  { code: "USD", name: "US Dollar", locale: "en-US", decimals: 2 },
  { code: "EUR", name: "Euro", locale: "de-DE", decimals: 2 },
  { code: "GBP", name: "Pound Sterling", locale: "en-GB", decimals: 2 },
  { code: "CAD", name: "Canadian Dollar", locale: "en-CA", decimals: 2 },
  { code: "AUD", name: "Australian Dollar", locale: "en-AU", decimals: 2 },
  { code: "INR", name: "Indian Rupee", locale: "en-IN", decimals: 2 },
  { code: "SEK", name: "Swedish Krona", locale: "sv-SE", decimals: 2 },
  { code: "JPY", name: "Japanese Yen", locale: "ja-JP", decimals: 0 },
];

const ACCOUNT = {
  email: "sam@example.com",
  createdAt: "4 March 2026",
  sessionEnds: "14 Dec 2026, 21:30",
  lastSynced: "14 Dec 2026, 09:41",
  expenses: 184,
  categories: 7,
};

const PREVIEW_ROWS = [
  { label: "Largest expense, 2 Dec (Housing)", stored: 1120.0 },
  { label: "Groceries, 11 Dec (Food)", stored: 46.35 },
  { label: "December total, 42 entries", stored: 2847.6 },
];

const MINOR_UNIT_MISMATCH = 23;

function formatMoney(amount, code) {
  const c = CURRENCIES.find((x) => x.code === code) || CURRENCIES[0];
  try {
    return new Intl.NumberFormat(c.locale, { style: "currency", currency: c.code }).format(amount);
  } catch (err) {
    return c.code + " " + amount.toFixed(c.decimals);
  }
}

export default function Screen() {
  const navigate = useNavigate();
  const [currency, setCurrency] = React.useState("USD");
  const [savedCurrency, setSavedCurrency] = React.useState("USD");
  const [saveState, setSaveState] = React.useState("idle"); // idle | saving | saved | nochange | error
  const [saveError, setSaveError] = React.useState("");
  const [signingOut, setSigningOut] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [confirmText, setConfirmText] = React.useState("");
  const [confirmError, setConfirmError] = React.useState("");
  const [deleting, setDeleting] = React.useState(false);

  const timers = React.useRef([]);
  const panelRef = React.useRef(null);
  const confirmInputRef = React.useRef(null);
  const deleteBtnRef = React.useRef(null);

  const after = (ms, fn) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
  };

  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  React.useEffect(() => {
    if (open && confirmInputRef.current) confirmInputRef.current.focus();
  }, [open]);

  const selected = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];
  const savedCur = CURRENCIES.find((c) => c.code === savedCurrency) || CURRENCIES[0];
  const dirty = currency !== savedCurrency;

  const onSave = (e) => {
    e.preventDefault();
    if (saveState === "saving") return;
    if (!dirty) {
      setSaveError("");
      setSaveState("nochange");
      return;
    }
    if (selected.decimals === 0) {
      setSaveState("error");
      setSaveError(
        selected.code +
          " is recorded in whole units, and " +
          MINOR_UNIT_MISMATCH +
          " of your expenses have cents. Choose a currency with 2 decimals, or round those entries on the Expenses screen first.",
      );
      return;
    }
    setSaveError("");
    setSaveState("saving");
    after(700, () => {
      setSavedCurrency(currency);
      setSaveState("saved");
    });
  };

  const onSignOut = () => {
    if (signingOut) return;
    setSigningOut(true);
    // AC-006: the session ends either way -- a revoked token on the server, or one the
    // server no longer recognises -- so the local session is always cleared and the
    // user is always sent back to sign in.
    api
      .POST("/auth/logout")
      .catch(() => undefined)
      .finally(() => {
        clearSessionToken();
        navigate("sign-in");
      });
  };

  const closeModal = () => {
    if (deleting) return;
    setOpen(false);
    setConfirmText("");
    setConfirmError("");
    if (deleteBtnRef.current) deleteBtnRef.current.focus();
  };

  const onPanelKeyDown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeModal();
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const nodes = panelRef.current.querySelectorAll("button, input");
    const list = Array.prototype.filter.call(nodes, (n) => !n.disabled);
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const onDeleteEverything = () => {
    if (confirmText.trim() !== "DELETE") {
      setConfirmError("Type DELETE in capitals to confirm. Nothing has been removed yet.");
      return;
    }
    setConfirmError("");
    setDeleting(true);
    after(900, () => navigate("sign-in"));
  };

  const ink = brand.primaryColor;
  const accent = brand.accentColor;
  const muted = brand.neutralColor;
  const rule = { borderTop: "2px solid " + ink };
  const labelCls = "block text-[11px] font-bold uppercase tracking-[0.14em]";
  const sectionH = "text-[20px] font-bold tracking-tight";

  return (
    <div
      className="ob-root mx-auto w-full max-w-3xl px-4 py-8 sm:px-6"
      style={{
        fontFamily: brand.fontBody,
        color: ink,
        backgroundColor: brand.backgroundColor,
        "--ob-ink": ink,
        "--ob-accent": accent,
      }}
    >
      <style>{`
        .ob-root button:focus-visible, .ob-root input:focus-visible, .ob-root select:focus-visible, .ob-root a:focus-visible {
          outline: 2px solid var(--ob-accent); outline-offset: 2px;
        }
        .ob-field { border: 2px solid var(--ob-ink); border-radius: 2px; }
        .ob-pop { animation: ob-pop 160ms ease-out both; }
        .ob-veil { animation: ob-fade 140ms ease-out both; }
        .ob-note { animation: ob-fade 180ms ease-out both; }
        @keyframes ob-pop { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @keyframes ob-fade { from { opacity: 0; } to { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .ob-pop, .ob-veil, .ob-note { animation: none !important; }
        }
      `}</style>

      <header data-wf="b-0-0" className="pb-4">
        <h1
          data-testid="settings-title"
          className="text-[34px] font-bold leading-none tracking-tight"
          style={{ fontFamily: brand.fontHeading }}
        >
          Settings
        </h1>
        <p className="mt-3 text-sm" style={{ color: muted }}>
          Your currency, your session and your account data. Changes here apply to this account
          only.
        </p>
      </header>

      <div style={rule} />

      {/* Default currency */}
      <form data-testid="default-currency-form" onSubmit={onSave} className="pt-6">
        <div data-wf="b-1-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className={sectionH} style={{ fontFamily: brand.fontHeading }}>
              Default currency
            </h2>
            <p className="text-[11px] uppercase tracking-[0.14em]" style={{ color: muted }}>
              In use: {savedCur.code}
            </p>
          </div>
          <p className="mt-2 max-w-[62ch] text-sm leading-6" style={{ color: muted }}>
            Every amount and every running total is shown in this currency. Your stored numbers are
            never converted.
          </p>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="default-currency" className={labelCls}>
                Currency
              </Label>
              <Select
                id="default-currency"
                data-testid="currency-usd-us-dollar-input"
                data-wf="i-1-0-0"
                className="ob-field mt-2 h-11 w-full bg-white px-3 text-[15px]"
                style={{ color: ink }}
                value={currency}
                aria-describedby="currency-help"
                onChange={(e) => {
                  setCurrency(e.target.value);
                  setSaveState("idle");
                  setSaveError("");
                }}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} &mdash; {c.name}
                  </option>
                ))}
              </Select>
              <p id="currency-help" className="mt-2 text-xs leading-5" style={{ color: muted }}>
                {selected.decimals === 2 ? "Shown with 2 decimals." : "Shown with no decimals."}{" "}
                Applies to {ACCOUNT.expenses} expenses across {ACCOUNT.categories} categories.
              </p>
            </div>

            <div className="ob-field p-3" aria-live="polite">
              <p className={labelCls} style={{ color: muted }}>
                How amounts will read
              </p>
              <dl className="mt-3 space-y-2" style={{ fontVariantNumeric: "tabular-nums" }}>
                {PREVIEW_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-baseline justify-between gap-3 text-[13px]"
                  >
                    <dt className="truncate" style={{ color: muted }}>
                      {row.label}
                    </dt>
                    <dd className="font-bold">{formatMoney(row.stored, currency)}</dd>
                  </div>
                ))}
              </dl>
              <p
                className="mt-3 border-t pt-2 text-[11px] leading-4"
                style={{ borderColor: "rgba(17,17,17,0.15)", color: muted }}
              >
                Stored values stay 1120.00, 46.35, 2847.60. Only the display changes.
              </p>
            </div>
          </div>

          {saveState === "error" ? (
            <p
              data-state="error"
              role="alert"
              className="ob-note mt-4 flex items-start gap-2 p-3 text-sm leading-6"
              style={{ border: "2px solid " + accent, borderRadius: brand.radius, color: ink }}
            >
              <AlertCircle
                size={16}
                aria-hidden="true"
                className="mt-1 shrink-0"
                style={{ color: accent }}
              />
              <span>
                <strong className="font-bold">Currency not changed.</strong> {saveError}
              </span>
            </p>
          ) : null}
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            data-wf="b-2-0"
            data-testid="save-currency-btn"
            type="submit"
            disabled={saveState === "saving"}
            className="h-12 w-full justify-center text-[15px] font-bold tracking-tight sm:w-1/2"
            style={{
              backgroundColor: ink,
              color: "#ffffff",
              borderRadius: brand.radius,
              opacity: saveState === "saving" ? 0.7 : 1,
              transition: "opacity 150ms ease",
            }}
          >
            {saveState === "saving" ? "Saving currency…" : "Save currency"}
          </Button>

          <p className="min-h-[20px] text-sm sm:w-1/2" aria-live="polite">
            {saveState === "saved" ? (
              <span className="ob-note inline-flex items-center gap-2 font-bold">
                <Check size={16} aria-hidden="true" />
                Saved. Totals now show in {savedCur.name} ({savedCur.code}).
              </span>
            ) : null}
            {saveState === "nochange" ? (
              <span className="ob-note" style={{ color: muted }}>
                {savedCur.code} is already your default. Pick another currency to change it.
              </span>
            ) : null}
            {saveState === "idle" && dirty ? (
              <span style={{ color: muted }}>
                Unsaved change: {savedCur.code} &rarr; {selected.code}
              </span>
            ) : null}
          </p>
        </div>
      </form>

      <div className="mt-8" style={rule} />

      {/* Session */}
      <section className="pt-6">
        <h2 className={sectionH} style={{ fontFamily: brand.fontHeading }}>
          Session
        </h2>

        <Card
          data-testid="signed-in-as-sam-example-com-card"
          data-wf="b-3-0"
          className="mt-4 bg-white p-4"
          style={{ border: "2px solid " + ink, borderRadius: brand.radius }}
        >
          <div className="flex items-start gap-3">
            <Avatar name="Sam Okonkwo" />
            <div className="min-w-0">
              <p className="text-[15px] font-bold leading-tight">Signed in as sam@example.com</p>
              <p className="mt-1 text-xs" style={{ color: muted }}>
                Only this account can see these expenses.
              </p>
            </div>
          </div>
          <dl
            className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t pt-4 text-[13px] sm:grid-cols-3"
            style={{ borderColor: "rgba(17,17,17,0.15)", fontVariantNumeric: "tabular-nums" }}
          >
            {[
              ["Account created", ACCOUNT.createdAt],
              ["This session ends", ACCOUNT.sessionEnds],
              ["Expenses logged", String(ACCOUNT.expenses)],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[11px] uppercase tracking-[0.14em]" style={{ color: muted }}>
                  {k}
                </dt>
                <dd className="mt-1 font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 flex items-center gap-2 text-xs" style={{ color: muted }}>
            <Clock size={13} aria-hidden="true" />
            Last synced {ACCOUNT.lastSynced}. Edits made since then are kept on this device until
            the next sync.
          </p>
        </Card>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            data-testid="sign-out-btn"
            data-wf="b-4-0"
            variant="secondary"
            onClick={onSignOut}
            disabled={signingOut}
            className="h-12 w-full justify-center bg-white text-[15px] font-bold sm:w-1/2"
            style={{ border: "2px solid " + ink, color: ink, borderRadius: brand.radius }}
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </Button>
          <p className="text-sm sm:w-1/2" style={{ color: muted }}>
            You will need your email and password to get back in.
          </p>
        </div>
      </section>

      <div className="mt-8" style={{ borderTop: "2px solid " + accent }} />

      {/* Delete account */}
      <section className="pt-6">
        <h2 className={sectionH} style={{ fontFamily: brand.fontHeading, color: accent }}>
          Delete account
        </h2>
        <p data-wf="b-5-0" className="mt-3 max-w-[62ch] text-sm leading-6">
          Deleting your account removes your expenses, categories and currency setting permanently.
          This cannot be undone, and your session ends straight away.
        </p>
        <Button
          data-wf="b-6-0"
          data-testid="delete-my-account-btn"
          ref={deleteBtnRef}
          onClick={() => setOpen(true)}
          className="mt-5 h-12 w-full justify-center gap-2 text-[15px] font-bold sm:w-1/2"
          style={{
            backgroundColor: accent,
            color: "#ffffff",
            border: "2px solid " + accent,
            borderRadius: brand.radius,
          }}
        >
          <Trash size={16} aria-hidden="true" />
          Delete my account
        </Button>
      </section>

      {open ? (
        <div
          data-wf="b-7-0"
          className="ob-veil fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
          style={{ backgroundColor: "rgba(17,17,17,0.6)" }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            data-testid="confirm-account-deletion-modal"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-body"
            onKeyDown={onPanelKeyDown}
            className="ob-pop w-full max-w-lg bg-white p-5 sm:p-6"
            style={{
              border: "2px solid " + accent,
              borderRadius: brand.radius,
              fontFamily: brand.fontBody,
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="delete-title"
                className="text-[20px] font-bold tracking-tight"
                style={{ fontFamily: brand.fontHeading }}
              >
                Confirm account deletion
              </h2>
              <Button
                variant="ghost"
                aria-label="Close confirmation dialog"
                onClick={closeModal}
                className="h-9 w-9 shrink-0 justify-center bg-white p-0"
                style={{ border: "2px solid " + ink, color: ink, borderRadius: brand.radius }}
              >
                <X size={16} aria-hidden="true" />
              </Button>
            </div>

            <p id="delete-body" className="mt-3 text-sm leading-6">
              This deletes {ACCOUNT.expenses} expenses, {ACCOUNT.categories} categories and your{" "}
              {savedCur.code} setting for {ACCOUNT.email}. We cannot restore them afterwards.
            </p>

            <div className="mt-5">
              <Label htmlFor="confirm-delete" className={labelCls}>
                Type DELETE to confirm
              </Label>
              <Input
                id="confirm-delete"
                data-wf="i-7-0-0"
                ref={confirmInputRef}
                value={confirmText}
                autoComplete="off"
                disabled={deleting}
                aria-invalid={confirmError ? "true" : "false"}
                aria-describedby={confirmError ? "confirm-delete-error" : undefined}
                onChange={(e) => {
                  setConfirmText(e.target.value);
                  if (confirmError) setConfirmError("");
                }}
                className="ob-field mt-2 h-11 w-full bg-white px-3 text-[15px] tracking-[0.12em]"
                style={{ color: ink, borderColor: confirmError ? accent : ink }}
              />
              {confirmError ? (
                <p
                  id="confirm-delete-error"
                  role="alert"
                  className="ob-note mt-2 flex items-start gap-2 text-sm"
                  style={{ color: accent }}
                >
                  <AlertCircle size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
                  {confirmError}
                </p>
              ) : null}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Button
                data-wf="b-8-0"
                data-testid="delete-everything-btn"
                onClick={onDeleteEverything}
                disabled={deleting}
                className="h-12 w-full justify-center text-[15px] font-bold"
                style={{
                  backgroundColor: accent,
                  color: "#ffffff",
                  border: "2px solid " + accent,
                  borderRadius: brand.radius,
                  opacity: deleting ? 0.75 : 1,
                  transition: "opacity 150ms ease",
                }}
              >
                {deleting ? "Deleting everything…" : "Delete everything"}
              </Button>
              <Button
                data-wf="b-8-1"
                variant="secondary"
                onClick={closeModal}
                disabled={deleting}
                className="h-12 w-full justify-center bg-white text-[15px] font-bold"
                style={{ border: "2px solid " + ink, color: ink, borderRadius: brand.radius }}
              >
                Cancel
              </Button>
            </div>
            <p className="mt-3 text-xs" style={{ color: muted }}>
              Cancel keeps your account and every expense exactly as it is.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
