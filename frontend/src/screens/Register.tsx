// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Button, Input, Label } = UI;

const { Check, Clock, AlertCircle, CheckCircle } = Icons;

const PRODUCT = "Ledgerline";
const TAKEN_EMAILS = ["maya.ellison@fastmail.com", "j.okafor@northvale.co.uk", "sam.rhee@pm.me"];

const FIELDS = [
  {
    key: "email",
    wf: "i-2-0-0",
    testid: "email-input",
    label: "Email",
    extra: "",
    type: "email",
    autoComplete: "email",
    hint: "You will sign in with this address.",
  },
  {
    key: "password",
    wf: "i-2-0-1",
    testid: "password-at-least-8-characters-input",
    label: "Password",
    extra: "(at least 8 characters)",
    type: "password",
    autoComplete: "new-password",
    hint: "Stored hashed. Pick something you do not use elsewhere.",
  },
  {
    key: "confirm",
    wf: "i-2-0-2",
    testid: "confirm-password-input",
    label: "Confirm password",
    extra: "",
    type: "password",
    autoComplete: "new-password",
    hint: "Type the same password a second time.",
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Screen() {
  const navigate = useNavigate();
  const ink = brand.primaryColor;
  const accent = brand.accentColor;
  const muted = brand.neutralColor;

  const [values, setValues] = React.useState({ email: "", password: "", confirm: "" });
  const [errors, setErrors] = React.useState({});
  const [status, setStatus] = React.useState("idle"); // idle | submitting | done
  const [offline, setOffline] = React.useState(false);

  const timerRef = React.useRef(null);
  const doneRef = React.useRef(null);
  const refs = {
    email: React.useRef(null),
    password: React.useRef(null),
    confirm: React.useRef(null),
  };

  React.useEffect(() => () => clearTimeout(timerRef.current), []);

  React.useEffect(() => {
    const goOn = () => setOffline(false);
    const goOff = () => setOffline(true);
    if (typeof navigator !== "undefined" && navigator.onLine === false) setOffline(true);
    window.addEventListener("online", goOn);
    window.addEventListener("offline", goOff);
    return () => {
      window.removeEventListener("online", goOn);
      window.removeEventListener("offline", goOff);
    };
  }, []);

  React.useEffect(() => {
    if (status === "done" && doneRef.current) doneRef.current.focus();
  }, [status]);

  const setField = (key, v) => {
    setValues((prev) => ({ ...prev, [key]: v }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const validate = () => {
    const next = {};
    const email = values.email.trim();
    if (!email) next.email = "Enter the email address you want to sign in with.";
    else if (!EMAIL_RE.test(email))
      next.email = "That is not a usable address. Check for a missing @ or domain.";

    if (!values.password) next.password = "Choose a password of at least 8 characters.";
    else if (values.password.length < 8)
      next.password = "That is " + values.password.length + " characters. Make it 8 or more.";

    if (!values.confirm) next.confirm = "Type your password a second time.";
    else if (values.password && values.confirm !== values.password)
      next.confirm = "The two passwords do not match.";

    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (status === "submitting") return;
    const next = validate();
    if (Object.keys(next).length) {
      setErrors(next);
      const first = FIELDS.find((f) => next[f.key]);
      if (first && refs[first.key].current) refs[first.key].current.focus();
      return;
    }
    setErrors({});
    setStatus("submitting");
    timerRef.current = setTimeout(() => {
      const email = values.email.trim().toLowerCase();
      if (TAKEN_EMAILS.indexOf(email) !== -1) {
        setStatus("idle");
        setErrors({
          email: "That email is already registered. Sign in instead, or use another address.",
        });
        if (refs.email.current) refs.email.current.focus();
        return;
      }
      setStatus("done");
    }, 900);
  };

  const busy = status === "submitting";
  const css =
    ".ol-focus:focus-visible{outline:2px solid " +
    accent +
    ";outline-offset:2px;}" +
    ".ol-in:focus-visible{outline:2px solid " +
    accent +
    ";outline-offset:-2px;}" +
    ".ol-in::placeholder{color:" +
    muted +
    ";}" +
    "@keyframes ol-rise{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}" +
    ".ol-rise{animation:ol-rise 180ms ease-out}" +
    "@keyframes ol-tick{0%,100%{opacity:.25}50%{opacity:1}}" +
    ".ol-tick{animation:ol-tick 900ms linear infinite}" +
    "@media (prefers-reduced-motion:reduce){.ol-rise,.ol-tick{animation:none}.ol-btn{transition:none}}";

  const labelCls = "block text-[11px] font-bold uppercase tracking-[0.14em]";

  return (
    <div
      className="min-h-screen w-full"
      style={{ backgroundColor: brand.backgroundColor, color: ink, fontFamily: brand.fontBody }}
    >
      <style>{css}</style>

      <div className="border-b-2" style={{ borderColor: ink }}>
        <div className="mx-auto flex max-w-5xl items-baseline justify-between gap-4 px-6 py-4">
          <span
            className="text-base font-bold uppercase tracking-[0.22em]"
            style={{ fontFamily: brand.fontHeading }}
          >
            {PRODUCT}
          </span>
          <span
            className="text-[11px] font-bold uppercase tracking-[0.14em]"
            style={{ color: muted }}
          >
            Personal expense ledger
          </span>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1
              data-wf="b-0-0"
              data-testid="create-account-title"
              className="text-[32px] font-bold leading-[1.1] tracking-[-0.02em] sm:text-[40px]"
              style={{ fontFamily: brand.fontHeading }}
            >
              Create account
            </h1>

            <p
              data-wf="b-1-0"
              className="mt-3 max-w-[52ch] text-[15px] leading-6"
              style={{ color: muted }}
            >
              Free to use. No payment details are ever requested.
            </p>

            {offline ? (
              <div
                className="ol-rise mt-6 flex items-start gap-2 border-2 px-4 py-3 text-[13px] leading-5"
                style={{ borderColor: muted, color: ink }}
                role="status"
              >
                <Clock className="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  No connection right now. What you type here is kept. Send it again once you are
                  back online.
                </span>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} noValidate className="mt-8">
              {status === "done" ? (
                <section
                  data-wf="b-2-0"
                  className="ol-rise border-2 p-6"
                  style={{ borderColor: ink }}
                  aria-live="polite"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle className="mt-[2px] h-5 w-5 shrink-0" aria-hidden="true" />
                    <div>
                      <h2
                        ref={doneRef}
                        tabIndex={-1}
                        className="ol-focus text-[20px] font-bold tracking-[-0.01em]"
                        style={{ fontFamily: brand.fontHeading }}
                      >
                        Account created
                      </h2>
                      <p
                        className="mt-2 max-w-[48ch] text-[14px] leading-6"
                        style={{ color: muted }}
                      >
                        You are signed in as{" "}
                        <span className="font-bold" style={{ color: ink }}>
                          {values.email.trim()}
                        </span>
                        . Your ledger starts empty, with Food, Transport, Housing and Entertainment
                        ready to use, and GBP as the default currency.
                      </p>
                    </div>
                  </div>
                </section>
              ) : (
                <section data-wf="b-2-0" className="border-2" style={{ borderColor: ink }}>
                  {FIELDS.map((f, i) => {
                    const err = errors[f.key];
                    return (
                      <div
                        key={f.key}
                        className={
                          "grid items-start gap-0 sm:grid-cols-[176px_1fr]" +
                          (i < FIELDS.length - 1 ? " border-b-2" : "")
                        }
                        style={{ borderColor: ink }}
                      >
                        <div
                          className="px-4 pb-1 pt-4 sm:h-full sm:border-r-2 sm:pb-4"
                          style={{ borderColor: ink }}
                        >
                          <Label
                            htmlFor={"reg-" + f.key}
                            className={labelCls}
                            style={{ color: ink }}
                          >
                            {f.label}
                            {f.extra ? (
                              <span
                                className="block pt-1 text-[11px] font-normal normal-case tracking-normal"
                                style={{ color: muted }}
                              >
                                {f.extra}
                              </span>
                            ) : null}
                          </Label>
                          <p
                            id={"hint-" + f.key}
                            className="mt-1 hidden text-[12px] leading-5 sm:block"
                            style={{ color: muted }}
                          >
                            {f.hint}
                          </p>
                        </div>

                        <div className="px-4 pb-4 pt-1 sm:pt-4">
                          <Input
                            data-wf={f.wf}
                            data-testid={f.testid}
                            id={"reg-" + f.key}
                            ref={refs[f.key]}
                            type={f.type}
                            value={values[f.key]}
                            autoComplete={f.autoComplete}
                            disabled={busy}
                            onChange={(e) => setField(f.key, e.target.value)}
                            aria-invalid={err ? "true" : undefined}
                            aria-describedby={(err ? "err-" + f.key + " " : "") + "hint-" + f.key}
                            className="ol-in w-full px-3 text-[16px]"
                            style={{
                              border: "2px solid " + (err ? accent : ink),
                              borderRadius: brand.radius,
                              height: "48px",
                              backgroundColor: brand.backgroundColor,
                              color: ink,
                              fontFamily: brand.fontBody,
                              opacity: busy ? 0.55 : 1,
                            }}
                          />
                          <p
                            className="mt-1 text-[12px] leading-5 sm:hidden"
                            style={{ color: muted }}
                            aria-hidden="true"
                          >
                            {f.hint}
                          </p>
                          {err ? (
                            <p
                              id={"err-" + f.key}
                              className="ol-rise mt-2 flex items-start gap-2 text-[13px] font-medium leading-5"
                              style={{ color: accent }}
                            >
                              <AlertCircle
                                className="mt-[2px] h-4 w-4 shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                <span className="font-bold">Check this: </span>
                                {err}
                              </span>
                            </p>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </section>
              )}

              <div data-wf="b-3-0" className="mt-6">
                {status === "done" ? (
                  <Button
                    type="button"
                    onClick={() => navigate("expenses")}
                    className="ol-focus ol-btn w-full text-[15px] font-bold tracking-[0.02em]"
                    style={{
                      backgroundColor: ink,
                      color: brand.backgroundColor,
                      border: "2px solid " + ink,
                      borderRadius: brand.radius,
                      height: "52px",
                      transition: "opacity 150ms ease",
                    }}
                  >
                    Go to my expenses
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    data-testid="create-account-btn"
                    disabled={busy}
                    aria-busy={busy ? "true" : "false"}
                    className="ol-focus ol-btn flex w-full items-center justify-center gap-3 text-[15px] font-bold tracking-[0.02em]"
                    style={{
                      backgroundColor: ink,
                      color: brand.backgroundColor,
                      border: "2px solid " + ink,
                      borderRadius: brand.radius,
                      height: "52px",
                      opacity: busy ? 0.6 : 1,
                      cursor: busy ? "not-allowed" : "pointer",
                      transition: "opacity 150ms ease",
                    }}
                  >
                    {busy ? (
                      <span
                        className="ol-tick inline-block h-[10px] w-[10px]"
                        style={{ backgroundColor: brand.backgroundColor }}
                        aria-hidden="true"
                      />
                    ) : null}
                    {busy ? "Creating account" : "Create account"}
                  </Button>
                )}
                <p className="mt-3 text-[12px] leading-5" style={{ color: muted }}>
                  By creating an account you get a private ledger. Only you can read your entries.
                </p>
              </div>
            </form>

            <p data-wf-parent="b-4-0" className="mt-8 text-[14px]">
              <button
                data-wf="b-4-0"
                data-testid="already-have-an-account-sign-in-link"
                type="button"
                onClick={() => navigate("sign-in")}
                className="ol-focus font-medium underline decoration-2 underline-offset-4"
                style={{ color: ink, background: "none", padding: "8px 0" }}
              >
                Already have an account? Sign in
              </button>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
