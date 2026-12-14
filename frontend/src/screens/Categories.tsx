// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";

const { Button, Input, Label, Table, THead, TBody, TR, TH, TD, Empty } = UI;

const { Plus, X, ChevronRight, Edit, AlertCircle, CheckCircle } = Icons;

export default function Screen() {
  const navigate = useNavigate();
  const P = brand.primaryColor;
  const A = brand.accentColor;
  const N = brand.neutralColor;
  const R = brand.radius;
  const RULE = "rgba(17,17,17,0.14)";

  // loading | ready | error (AC-031, AC-032: the signed-in user's own categories,
  // including the defaults made at account creation).
  const [view, setView] = React.useState("loading");
  const [cats, setCats] = React.useState([]);
  const [name, setName] = React.useState("");
  const [addErr, setAddErr] = React.useState("");
  const [notice, setNotice] = React.useState(null);
  const [flashId, setFlashId] = React.useState(null);
  const [target, setTarget] = React.useState(null);
  const [rName, setRName] = React.useState("");
  const [rErr, setRErr] = React.useState("");

  const fieldRef = React.useRef(null);
  const triggerRef = React.useRef(null);

  const loadCategories = React.useCallback(async () => {
    setView("loading");
    try {
      const { data, error } = await api.GET("/categories");
      if (error || !data) {
        setView("error");
        return;
      }
      setCats(data);
      setView("ready");
    } catch {
      setView("error");
    }
  }, []);

  React.useEffect(() => {
    loadCategories();
  }, [loadCategories]);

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

  async function handleAdd(e) {
    e.preventDefault();
    const value = name.trim();
    if (!value) {
      setAddErr("Category name cannot be blank");
      return;
    }
    if (clash(value, null)) {
      setAddErr("You already have a category with that name");
      return;
    }
    const { data, error } = await api.POST("/categories", { body: { name: value } });
    if (error || !data) {
      setAddErr("You already have a category with that name");
      return;
    }
    setCats((prev) => [...prev, data]);
    setFlashId(data.id);
    setAddErr("");
    setName("");
    setNotice("Category saved");
  }

  async function handleRename(e) {
    e.preventDefault();
    const value = rName.trim();
    if (!value) {
      setRErr("Category name cannot be blank");
      return;
    }
    if (clash(value, target.id)) {
      setRErr("You already have a category with that name");
      return;
    }
    const { data, error } = await api.PATCH("/categories/{category_id}", {
      params: { path: { category_id: target.id } },
      body: { name: value },
    });
    if (error || !data) {
      setRErr("You already have a category with that name");
      return;
    }
    setCats((prev) => prev.map((c) => (c.id === target.id ? data : c)));
    setFlashId(target.id);
    setNotice("Category saved");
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

  const headRow = (
    <THead>
      <TR>
        <TH
          className="text-left"
          style={{ ...labelStyle, borderBottom: "2px solid " + P, padding: "8px 12px" }}
        >
          Name
        </TH>
        <TH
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
        <header className="pb-4" style={{ borderBottom: "2px solid " + P }}>
          <h1
            data-testid="categories-title"
            className="text-3xl font-bold"
            style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.02em" }}
          >
            Categories
          </h1>
          <p className="mt-2 text-sm" style={{ color: N, maxWidth: "62ch" }}>
            Private to your account: these categories belong only to you and are never shared with
            other users.
          </p>
        </header>

        <form
          onSubmit={handleAdd}
          className="mt-6 grid gap-3 sm:grid-cols-12 sm:items-start"
          noValidate
        >
          <div className="sm:col-span-8">
            <Label htmlFor="new-category" style={labelStyle}>
              New category name
            </Label>
            <Input
              id="new-category"
              data-testid="new-category-name-input"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (addErr) setAddErr("");
              }}
              aria-invalid={addErr ? "true" : undefined}
              aria-describedby={addErr ? "new-category-error" : undefined}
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
              data-testid="add-category-btn"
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

        <section className="mt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              className="text-lg font-bold"
              style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.01em" }}
            >
              Your categories
            </h2>
          </div>

          <div className="mt-3" style={{ border: "2px solid " + P, borderRadius: R }}>
            {view === "loading" ? (
              <div aria-busy="true" aria-label="Loading your categories">
                <Table data-testid="your-categories-table" className="w-full text-sm">
                  {headRow}
                  <TBody>
                    {[0, 1, 2, 3].map((i) => (
                      <TR key={i} style={{ borderBottom: "1px solid " + RULE }}>
                        <TD style={{ padding: "10px 12px" }}>
                          <span
                            className="block h-4 w-32 animate-pulse"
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
                  Something went wrong fetching /categories. Nothing you typed was lost.
                </p>
                <Button
                  onClick={loadCategories}
                  className="ob-focus mt-4 px-4 font-semibold"
                  style={btnPrimary}
                >
                  Load categories again
                </Button>
              </div>
            ) : cats.length === 0 ? (
              <div className="p-2">
                <Empty
                  title="Your default categories are missing"
                  description="Food, Transport, Housing and Entertainment come with every account. Type a name above to start your own set."
                  action={null}
                />
              </div>
            ) : (
              <Table
                data-testid="your-categories-table"
                className="w-full text-sm"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {headRow}
                <TBody>
                  {cats.map((c, idx) => (
                    <TR
                      key={c.id}
                      data-testid={idx === 0 ? "list-1" : undefined}
                      className={"ob-row" + (flashId === c.id ? " ob-new" : "")}
                      style={{
                        borderBottom: idx === cats.length - 1 ? "none" : "1px solid " + RULE,
                      }}
                    >
                      <TD style={{ padding: "10px 12px" }}>
                        <span className="font-semibold">{c.name}</span>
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
              data-testid="rename-category-modal"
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
                    data-testid="save-name-btn"
                    type="submit"
                    className="ob-focus w-full justify-center px-4 font-semibold"
                    style={btnPrimary}
                  >
                    Save name
                  </Button>
                  <Button
                    data-testid="cancel-btn"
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
            data-testid="view-expenses-by-category-link"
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
