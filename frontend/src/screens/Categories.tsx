// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Button, Input, Label, Badge, Table, THead, TBody, TR, TH, TD, Empty } = UI;

const { Plus, X, ChevronRight, Edit, AlertCircle, CheckCircle } = Icons;

const ACCOUNT = { email: "satya.ganaraju@quorq.ai", created: "2026-11-03" };

const SEED = [
  { id: "cat_8841", name: "Food", created_at: "2026-11-03", is_default: true, used: 34 },
  { id: "cat_8842", name: "Transport", created_at: "2026-11-03", is_default: true, used: 18 },
  { id: "cat_8843", name: "Housing", created_at: "2026-11-03", is_default: true, used: 4 },
  { id: "cat_8844", name: "Entertainment", created_at: "2026-11-03", is_default: true, used: 9 },
  { id: "cat_9107", name: "Coffee", created_at: "2026-11-28", is_default: false, used: 23 },
];

const DEFAULTS = ["Food", "Transport", "Housing", "Entertainment"];

function fmtDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function Screen() {
  const navigate = useNavigate();
  const P = brand.primaryColor;
  const A = brand.accentColor;
  const N = brand.neutralColor;
  const R = brand.radius;
  const RULE = "rgba(17,17,17,0.14)";

  const [view, setView] = React.useState("ready"); // ready | loading | empty | error | denied
  const [cats, setCats] = React.useState(SEED);
  const [name, setName] = React.useState("");
  const [addErr, setAddErr] = React.useState("");
  const [notice, setNotice] = React.useState(null);
  const [flashId, setFlashId] = React.useState(null);
  const [target, setTarget] = React.useState(null);
  const [rName, setRName] = React.useState("");
  const [rErr, setRErr] = React.useState("");

  const fieldRef = React.useRef(null);
  const triggerRef = React.useRef(null);

  const closeRename = React.useCallback(() => {
    setTarget(null);
    setRErr("");
    if (triggerRef.current) triggerRef.current.focus();
  }, []);

  React.useEffect(() => {
    if (!target) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closeRename();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [target, closeRename]);

  React.useEffect(() => {
    if (target && fieldRef.current) fieldRef.current.focus();
  }, [target]);

  const clash = (value, skipId) =>
    cats.some((c) => c.id !== skipId && c.name.trim().toLowerCase() === value.trim().toLowerCase());

  function handleAdd(e) {
    e.preventDefault();
    const value = name.trim();
    if (!value) {
      setAddErr("Enter a name for the category.");
      return;
    }
    if (clash(value, null)) {
      setAddErr('You already have a category called "' + value + '". Pick a different name.');
      return;
    }
    const row = {
      id: "cat_" + Math.floor(Math.random() * 9000 + 1000),
      name: value,
      created_at: "2026-12-14",
      is_default: false,
      used: 0,
    };
    setCats((prev) => [...prev, row]);
    setFlashId(row.id);
    setAddErr("");
    setName("");
    setNotice('Added "' + value + '". It is ready to pick when you log an expense.');
    setView("ready");
  }

  function handleRename(e) {
    e.preventDefault();
    const value = rName.trim();
    if (!value) {
      setRErr("Enter a name for the category.");
      return;
    }
    if (clash(value, target.id)) {
      setRErr('"' + value + '" is already one of your categories. Pick a different name.');
      return;
    }
    const was = target.name;
    setCats((prev) => prev.map((c) => (c.id === target.id ? { ...c, name: value } : c)));
    setFlashId(target.id);
    setNotice(
      was === value
        ? 'Saved "' + value + '". Nothing changed.'
        : 'Renamed "' + was + '" to "' + value + '". Expenses in it now show the new name.',
    );
    closeRename();
  }

  const btnPrimary = {
    backgroundColor: P,
    color: brand.backgroundColor,
    border: "2px solid " + P,
    borderRadius: R,
    minHeight: "44px",
  };
  const btnGhost = {
    backgroundColor: brand.backgroundColor,
    color: P,
    border: "2px solid " + P,
    borderRadius: R,
    minHeight: "44px",
  };
  const inputStyle = {
    border: "2px solid " + P,
    borderRadius: R,
    backgroundColor: brand.backgroundColor,
    color: P,
    minHeight: "44px",
  };
  const labelStyle = {
    fontSize: "11px",
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: N,
    fontWeight: 700,
  };

  const customCount = cats.filter((c) => !c.is_default).length;
  const defaultCount = cats.length - customCount;

  const headRow = (
    <THead>
      <TR>
        <TH
          data-wf="i-2-0-0"
          className="text-left"
          style={{ ...labelStyle, borderBottom: "2px solid " + P, padding: "8px 12px" }}
        >
          Name
        </TH>
        <TH
          data-wf="i-2-0-1"
          className="text-left"
          style={{ ...labelStyle, borderBottom: "2px solid " + P, padding: "8px 12px" }}
        >
          Created
        </TH>
        <TH
          data-wf="i-2-0-2"
          className="text-right"
          style={{ ...labelStyle, borderBottom: "2px solid " + P, padding: "8px 12px" }}
        >
          Actions
        </TH>
      </TR>
    </THead>
  );

  return (
    <div
      className="p-4 sm:p-6"
      style={{ fontFamily: brand.fontBody, color: P, backgroundColor: brand.backgroundColor }}
    >
      <style>{`
        .ob-focus:focus-visible { outline: 2px solid ${A}; outline-offset: 2px; }
        .ob-row:hover { background-color: rgba(17,17,17,0.04); }
        @keyframes ob-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
        @keyframes ob-panel { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .ob-new { animation: ob-in 200ms ease-out; }
        .ob-dialog { animation: ob-panel 160ms ease-out; }
        @media (prefers-reduced-motion: reduce) { .ob-new, .ob-dialog { animation: none; } }
      `}</style>

      <div className="mx-auto w-full max-w-4xl">
        <header data-wf="b-0-0" className="pb-4" style={{ borderBottom: "2px solid " + P }}>
          <h1
            className="text-3xl font-bold"
            style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.02em" }}
          >
            Categories
          </h1>
          <p className="mt-2 text-sm" style={{ color: N, maxWidth: "62ch" }}>
            Private to your account ({ACCOUNT.email}). Food, Transport, Housing and Entertainment
            were added when the account was created on{" "}
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmtDate(ACCOUNT.created)}</span>.
          </p>
        </header>

        <form
          onSubmit={handleAdd}
          className="mt-6 grid gap-3 sm:grid-cols-12 sm:items-start"
          noValidate
        >
          <div data-wf="b-1-0" className="sm:col-span-8">
            <Label htmlFor="new-category" style={labelStyle}>
              New category name
            </Label>
            <p id="new-category-help" className="mt-1 text-xs" style={{ color: N }}>
              Short and specific, like Groceries or Train fare.
            </p>
            <Input
              id="new-category"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (addErr) setAddErr("");
              }}
              aria-invalid={addErr ? "true" : undefined}
              aria-describedby={
                addErr ? "new-category-help new-category-error" : "new-category-help"
              }
              className="ob-focus mt-2 w-full px-3 text-base"
              style={{ ...inputStyle, borderColor: addErr ? A : P }}
            />
            {addErr ? (
              <p
                id="new-category-error"
                className="mt-2 flex items-start gap-2 text-sm font-medium"
                style={{ color: A }}
              >
                <AlertCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                {addErr}
              </p>
            ) : null}
          </div>
          <div className="sm:col-span-4 sm:pt-[46px]">
            <Button
              data-wf="b-1-1"
              type="submit"
              className="ob-focus w-full justify-center gap-2 px-4 font-semibold"
              style={btnPrimary}
            >
              <Plus size={16} aria-hidden="true" />
              Add category
            </Button>
          </div>
        </form>

        <div aria-live="polite" className="mt-4">
          {notice ? (
            <div
              className="flex items-start justify-between gap-3 px-3 py-2"
              style={{ border: "2px solid " + P, borderRadius: R }}
            >
              <p className="flex items-start gap-2 text-sm">
                <CheckCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                {notice}
              </p>
            </div>
          ) : null}
        </div>

        <section data-wf="b-2-0" className="mt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              className="text-lg font-bold"
              style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.01em" }}
            >
              Your categories
            </h2>
            {view === "ready" ? (
              <p className="text-xs" style={{ color: N, fontVariantNumeric: "tabular-nums" }}>
                {cats.length} in total. {defaultCount} from the defaults, {customCount} added by
                you.
              </p>
            ) : null}
          </div>

          <div className="mt-3" style={{ border: "2px solid " + P, borderRadius: R }}>
            {view === "loading" ? (
              <div aria-busy="true" aria-label="Loading your categories">
                <Table className="w-full text-sm">
                  {headRow}
                  <TBody>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <TR key={i} style={{ borderBottom: "1px solid " + RULE }}>
                        <TD style={{ padding: "10px 12px" }}>
                          <span
                            className="block h-4 w-32 animate-pulse"
                            style={{ backgroundColor: RULE }}
                          />
                        </TD>
                        <TD style={{ padding: "10px 12px" }}>
                          <span
                            className="block h-4 w-24 animate-pulse"
                            style={{ backgroundColor: RULE }}
                          />
                        </TD>
                        <TD style={{ padding: "10px 12px" }}>
                          <span
                            className="ml-auto block h-4 w-16 animate-pulse"
                            style={{ backgroundColor: RULE }}
                          />
                        </TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </div>
            ) : view === "error" ? (
              <div className="p-6">
                <h3 className="flex items-center gap-2 text-base font-bold">
                  <AlertCircle size={18} aria-hidden="true" style={{ color: A }} />
                  Your categories did not load
                </h3>
                <p className="mt-2 text-sm" style={{ color: N, maxWidth: "58ch" }}>
                  The request to /categories timed out after 10 seconds. Nothing you typed was lost.
                </p>
                <Button
                  onClick={() => setView("ready")}
                  className="ob-focus mt-4 px-4 font-semibold"
                  style={btnPrimary}
                >
                  Load categories again
                </Button>
              </div>
            ) : view === "denied" ? (
              <div className="p-6" style={{ borderLeft: "4px solid " + A }}>
                <h3 className="text-base font-bold">That category belongs to another account</h3>
                <p className="mt-2 text-sm" style={{ color: N, maxWidth: "58ch" }}>
                  Categories are private. You can only open the ones created under {ACCOUNT.email}.
                  If you expected to see it here, check which account you signed in with.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    onClick={() => setView("ready")}
                    className="ob-focus px-4 font-semibold"
                    style={btnPrimary}
                  >
                    Back to my categories
                  </Button>
                  <Button
                    onClick={() => navigate("settings")}
                    className="ob-focus px-4 font-semibold"
                    style={btnGhost}
                  >
                    Open settings
                  </Button>
                </div>
              </div>
            ) : cats.length === 0 ? (
              <div className="p-2">
                <Empty
                  title="Your default categories are missing"
                  description="Food, Transport, Housing and Entertainment come with every account. Restore them, or type a name above to start your own set."
                  action={
                    <Button
                      onClick={() => {
                        setCats(SEED.filter((c) => c.is_default));
                        setNotice("Restored the four default categories.");
                      }}
                      className="ob-focus px-4 font-semibold"
                      style={btnPrimary}
                    >
                      Restore default categories
                    </Button>
                  }
                />
              </div>
            ) : (
              <Table className="w-full text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
                {headRow}
                <TBody data-wf="b-3-0">
                  {cats.map((c, idx) => (
                    <TR
                      key={c.id}
                      data-wf={idx < 5 ? "i-3-0-" + idx : undefined}
                      className={"ob-row" + (flashId === c.id ? " ob-new" : "")}
                      style={{
                        borderBottom: idx === cats.length - 1 ? "none" : "1px solid " + RULE,
                      }}
                    >
                      <TD style={{ padding: "10px 12px" }}>
                        <span className="font-semibold">{c.name}</span>
                        <span className="ml-2 align-middle">
                          <Badge style={{ borderRadius: R, border: "1px solid " + RULE, color: N }}>
                            {c.is_default ? "Default" : "Added by you"}
                          </Badge>
                        </span>
                        <span className="mt-0.5 block text-xs sm:hidden" style={{ color: N }}>
                          Created {fmtDate(c.created_at)}
                        </span>
                      </TD>
                      <TD
                        className="hidden sm:table-cell"
                        style={{ padding: "10px 12px", color: N }}
                      >
                        {fmtDate(c.created_at)}
                      </TD>
                      <TD className="text-right" style={{ padding: "10px 12px" }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            triggerRef.current = e.currentTarget;
                            setTarget(c);
                            setRName(c.name);
                            setRErr("");
                            setFlashId(null);
                          }}
                          className="ob-focus inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold"
                          style={{ border: "2px solid " + P, borderRadius: R, minHeight: "40px" }}
                        >
                          <Edit size={14} aria-hidden="true" />
                          Rename
                          <span className="sr-only"> {c.name}</span>
                        </button>
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            )}
          </div>
        </section>

        {target ? (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-24"
            style={{ backgroundColor: "rgba(17,17,17,0.45)" }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeRename();
            }}
          >
            <div
              data-wf="b-4-0"
              role="dialog"
              aria-modal="true"
              aria-labelledby="rename-title"
              className="ob-dialog w-full max-w-md p-5"
              style={{
                backgroundColor: brand.backgroundColor,
                border: "2px solid " + P,
                borderRadius: R,
                boxShadow: "0 12px 32px rgba(17,17,17,0.22)",
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <h2
                  id="rename-title"
                  className="text-lg font-bold"
                  style={{ fontFamily: brand.fontHeading }}
                >
                  Rename category
                </h2>
                <button
                  type="button"
                  aria-label="Close rename category"
                  onClick={closeRename}
                  className="ob-focus -m-2 p-2"
                  style={{ color: N }}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-1 text-sm" style={{ color: N }}>
                Currently "{target.name}". Expenses already filed under it keep their amounts and
                dates.
              </p>

              <form onSubmit={handleRename} className="mt-4" noValidate>
                <Label htmlFor="rename-field" style={labelStyle}>
                  Category name
                </Label>
                <Input
                  id="rename-field"
                  data-wf="i-4-0-0"
                  ref={fieldRef}
                  value={rName}
                  onChange={(e) => {
                    setRName(e.target.value);
                    if (rErr) setRErr("");
                  }}
                  aria-invalid={rErr ? "true" : undefined}
                  aria-describedby={rErr ? "rename-error" : undefined}
                  className="ob-focus mt-2 w-full px-3 text-base"
                  style={{ ...inputStyle, borderColor: rErr ? A : P }}
                />
                {rErr ? (
                  <p
                    id="rename-error"
                    className="mt-2 flex items-start gap-2 text-sm font-medium"
                    style={{ color: A }}
                  >
                    <AlertCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                    {rErr}
                  </p>
                ) : null}

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Button
                    data-wf="b-5-0"
                    type="submit"
                    className="ob-focus w-full justify-center px-4 font-semibold"
                    style={btnPrimary}
                  >
                    Save name
                  </Button>
                  <Button
                    data-wf="b-5-1"
                    type="button"
                    onClick={closeRename}
                    className="ob-focus w-full justify-center px-4 font-semibold"
                    style={btnGhost}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </div>
        ) : null}

        <p className="mt-6">
          <button
            type="button"
            data-wf="b-6-0"
            onClick={() => navigate("expenses")}
            className="ob-focus inline-flex items-center gap-1 py-2 text-sm font-semibold underline underline-offset-4"
          >
            View expenses by category
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </p>
      </div>
    </div>
  );
}
