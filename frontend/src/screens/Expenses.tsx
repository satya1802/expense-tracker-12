// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";

const { Button, Input, Textarea, Label, Select, Table, THead, TBody, TR, TH, TD, Empty } = UI;

const { Plus, X, Trash, Edit, Filter, AlertCircle, CheckCircle } = Icons;

const CURRENCY = "USD";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const CATEGORIES = [
  { id: "cat_food", name: "Food" },
  { id: "cat_transport", name: "Transport" },
  { id: "cat_housing", name: "Housing" },
  { id: "cat_entertainment", name: "Entertainment" },
  { id: "cat_health", name: "Health" },
];

const SEED = [
  {
    id: "exp_8821",
    category_id: "cat_food",
    amount: 16.4,
    expense_date: "2026-12-14",
    note: "Lunch at Tartine, met Rhea",
  },
  {
    id: "exp_8814",
    category_id: "cat_transport",
    amount: 40,
    expense_date: "2026-12-12",
    note: "Clipper card top-up",
  },
  {
    id: "exp_8809",
    category_id: "cat_housing",
    amount: 28.75,
    expense_date: "2026-12-10",
    note: "Renters insurance, December",
  },
  {
    id: "exp_8803",
    category_id: "cat_entertainment",
    amount: 34,
    expense_date: "2026-12-08",
    note: "Two tickets, Alamo Drafthouse",
  },
  {
    id: "exp_8797",
    category_id: "cat_food",
    amount: 112.65,
    expense_date: "2026-12-05",
    note: "Weekly groceries, Berkeley Bowl",
  },
  {
    id: "exp_8790",
    category_id: "cat_health",
    amount: 65,
    expense_date: "2026-12-02",
    note: "Dentist copay",
  },
  {
    id: "exp_8781",
    category_id: "cat_housing",
    amount: 875,
    expense_date: "2026-11-28",
    note: "December rent, my share",
  },
  {
    id: "exp_8774",
    category_id: "cat_transport",
    amount: 76.7,
    expense_date: "2026-11-24",
    note: "",
  },
];

const FILTER_DEFAULT = { start: "2026-11-01", end: "2026-12-14", category: "all" };
const FILTER_NONE = { start: "", end: "", category: "all" };
const BLANK = { amount: "", expense_date: "2026-12-14", category_id: "", note: "" };

const CSS = `@keyframes wfRow{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
@keyframes wfPanel{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.wf-row{animation:wfRow .22s ease-out}.wf-panel{animation:wfPanel .18s ease-out}
.wf-skel{animation:wfPulse 1.1s ease-in-out infinite}
@keyframes wfPulse{0%,100%{opacity:.35}50%{opacity:.15}}
@media (prefers-reduced-motion:reduce){.wf-row,.wf-panel,.wf-skel{animation:none}}`;

function fmtDate(iso) {
  if (!iso) return "";
  const p = iso.split("-");
  return p[2] + " " + MONTHS[Number(p[1]) - 1] + " " + p[0];
}
function fmtMoney(n) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function catName(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.name : "Uncategorised";
}

export default function Screen() {
  const navigate = useNavigate();
  const ink = brand.primaryColor;
  const neutral = brand.neutralColor;
  const accent = brand.accentColor;
  const hair = "rgba(17,17,17,0.14)";
  const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
  const label = "block text-[11px] font-semibold uppercase tracking-[0.16em]";

  const [expenses, setExpenses] = React.useState(SEED);
  const [draft, setDraft] = React.useState(FILTER_DEFAULT);
  const [filters, setFilters] = React.useState(FILTER_DEFAULT);
  const [rangeError, setRangeError] = React.useState("");
  const [listState, setListState] = React.useState("ready");
  const [rowConfirm, setRowConfirm] = React.useState(null);
  const [flash, setFlash] = React.useState(null);
  const [newId, setNewId] = React.useState(null);
  const [modal, setModal] = React.useState(null);
  const [values, setValues] = React.useState(BLANK);
  const [errors, setErrors] = React.useState({});
  const [modalConfirm, setModalConfirm] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const timer = React.useRef(null);
  const firstField = React.useRef(null);
  const panelRef = React.useRef(null);

  React.useEffect(() => () => clearTimeout(timer.current), []);
  React.useEffect(() => {
    if (modal && firstField.current) firstField.current.focus();
  }, [modal]);

  const visible = expenses.filter((e) => {
    if (filters.start && e.expense_date < filters.start) return false;
    if (filters.end && e.expense_date > filters.end) return false;
    if (filters.category !== "all" && e.category_id !== filters.category) return false;
    return true;
  });
  const total = visible.reduce((s, e) => s + e.amount, 0);
  const filtersOn = filters.start !== "" || filters.end !== "" || filters.category !== "all";
  const rangeLabel =
    filters.start || filters.end
      ? (filters.start ? fmtDate(filters.start) : "the start") +
        " to " +
        (filters.end ? fmtDate(filters.end) : "today")
      : "All dates";
  const catLabel = filters.category === "all" ? "all categories" : catName(filters.category);

  function applyFilters(ev) {
    ev.preventDefault();
    if (draft.start && draft.end && draft.start > draft.end) {
      setRangeError("The end date is before the start date. Swap them and apply again.");
      return;
    }
    setRangeError("");
    setListState("loading");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setFilters(draft);
      setListState("ready");
    }, 420);
  }
  function clearFilters() {
    clearTimeout(timer.current);
    setRangeError("");
    setDraft(FILTER_NONE);
    setFilters(FILTER_NONE);
    setListState("ready");
  }
  function openAdd() {
    setValues(BLANK);
    setErrors({});
    setModalConfirm(false);
    setModal({ mode: "add", id: null });
  }
  function openEdit(e) {
    setValues({
      amount: e.amount.toFixed(2),
      expense_date: e.expense_date,
      category_id: e.category_id,
      note: e.note,
    });
    setErrors({});
    setModalConfirm(false);
    setModal({ mode: "edit", id: e.id });
  }
  function closeModal() {
    setModal(null);
    setModalConfirm(false);
  }
  async function save(ev) {
    ev.preventDefault();
    const next = {};
    const amt = values.amount.trim();
    if (!amt) next.amount = "Amount is required";
    else if (!/^\d+(\.\d{1,2})?$/.test(amt) || Number(amt) <= 0)
      next.amount = "Enter a valid amount";
    if (!values.expense_date) next.expense_date = "Date is required";
    if (!values.category_id) next.category_id = "Category is required";
    setErrors(next);
    if (Object.keys(next).length) return;
    const note = values.note.trim();
    if (modal.mode === "add") {
      setSaving(true);
      try {
        const { data, error } = await api.POST("/expenses", {
          body: {
            amount: Number(amt),
            date: values.expense_date,
            category_id: values.category_id,
            note: note || undefined,
          },
        });
        if (error || !data) {
          setErrors({ amount: "Enter a valid amount" });
          setSaving(false);
          return;
        }
        const id = data.id;
        setExpenses((prev) =>
          [
            {
              id,
              category_id: data.category_id,
              amount: data.amount,
              expense_date: data.date,
              note: data.note || "",
            },
            ...prev,
          ].sort((a, b) => (a.expense_date < b.expense_date ? 1 : -1)),
        );
        setNewId(id);
        setFlash({ tone: "ok", text: "Expense saved" });
      } catch {
        setErrors({ amount: "Enter a valid amount" });
        setSaving(false);
        return;
      }
      setSaving(false);
    } else {
      setExpenses((prev) =>
        prev.map((e) =>
          e.id === modal.id
            ? {
                ...e,
                amount: Number(amt),
                expense_date: values.expense_date,
                category_id: values.category_id,
                note,
              }
            : e,
        ),
      );
      setNewId(modal.id);
      setFlash({ tone: "ok", text: "Expense saved" });
    }
    closeModal();
  }
  function remove(id) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    setRowConfirm(null);
    closeModal();
    setFlash({ tone: "ok", text: "Expense deleted" });
  }
  function trapTab(ev) {
    if (ev.key === "Escape") {
      ev.stopPropagation();
      closeModal();
      return;
    }
    if (ev.key !== "Tab" || !panelRef.current) return;
    const f = panelRef.current.querySelectorAll("button, input, select, textarea, a[href]");
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === first) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault();
      first.focus();
    }
  }

  const fieldErr = (msg, id) =>
    msg ? (
      <p id={id} className="mt-1 flex items-start gap-1 text-[13px]" style={{ color: accent }}>
        <AlertCircle size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
        {msg}
      </p>
    ) : null;

  const inputBase = "w-full border-2 bg-white px-3 py-2 text-[15px] " + focus;
  const catOptions = [{ value: "", label: "Select a category" }].concat(
    CATEGORIES.map((c) => ({ value: c.id, label: c.name })),
  );

  return (
    <div
      className="mx-auto max-w-[1080px] p-5 md:p-8"
      style={{ fontFamily: brand.fontBody, color: ink, backgroundColor: brand.backgroundColor }}
    >
      <style>{CSS}</style>

      <div
        className="flex flex-wrap items-end justify-between gap-4 border-b-2 pb-5"
        style={{ borderColor: ink }}
      >
        <div data-wf="b-0-0" className="min-w-[220px]">
          <h1
            data-testid="expenses-title"
            className="text-[32px] font-bold leading-none tracking-tight"
            style={{ fontFamily: brand.fontHeading }}
          >
            Expenses
          </h1>
          <p className="mt-2 text-sm" style={{ color: neutral }}>
            Your ledger only. Amounts are recorded in {CURRENCY}, your default currency.
          </p>
        </div>
        <Button
          data-wf="b-0-1"
          data-testid="add-expense-btn"
          onClick={openAdd}
          className={"min-h-[44px] border-2 px-5 text-[15px] font-semibold " + focus}
          style={{
            backgroundColor: ink,
            color: "#ffffff",
            borderColor: ink,
            borderRadius: brand.radius,
            outlineColor: accent,
          }}
        >
          <Plus size={16} aria-hidden="true" /> Add expense
        </Button>
      </div>

      <div role="status" aria-live="polite" className="mt-4">
        {flash ? (
          <div
            className="wf-row flex items-start gap-3 border-2 px-4 py-3 text-sm"
            style={{ borderColor: ink }}
          >
            <span className="flex items-start gap-2">
              <CheckCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
              {flash.text}
            </span>
          </div>
        ) : null}
      </div>

      <form
        data-wf="b-1-0"
        onSubmit={applyFilters}
        className="mt-4 border-2 p-4"
        style={{ borderColor: ink }}
      >
        <h2 className={label} style={{ color: neutral }}>
          Filter the list
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_auto] lg:items-end">
          <div>
            <Label htmlFor="f-start" className="mb-1 block text-[13px] font-semibold">
              Start date
            </Label>
            <Input
              data-wf="i-1-0-0"
              data-testid="start-date-01-nov-2026-select"
              id="f-start"
              type="date"
              value={draft.start}
              onChange={(e) => setDraft({ ...draft, start: e.target.value })}
              className={inputBase}
              style={{
                borderColor: ink,
                borderRadius: brand.radius,
                outlineColor: accent,
                fontVariantNumeric: "tabular-nums",
              }}
            />
          </div>
          <div>
            <Label htmlFor="f-end" className="mb-1 block text-[13px] font-semibold">
              End date
            </Label>
            <Input
              data-wf="i-1-0-1"
              data-testid="end-date-14-dec-2026-select"
              id="f-end"
              type="date"
              value={draft.end}
              onChange={(e) => setDraft({ ...draft, end: e.target.value })}
              className={inputBase}
              style={{
                borderColor: ink,
                borderRadius: brand.radius,
                outlineColor: accent,
                fontVariantNumeric: "tabular-nums",
              }}
            />
          </div>
          <div>
            <Label htmlFor="f-cat" className="mb-1 block text-[13px] font-semibold">
              Category
            </Label>
            <Select
              data-wf="i-1-0-2"
              data-testid="category-all-categories-select"
              id="f-cat"
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              options={[{ value: "all", label: "All categories" }].concat(
                CATEGORIES.map((c) => ({ value: c.id, label: c.name })),
              )}
              className={inputBase}
              style={{ borderColor: ink, borderRadius: brand.radius, outlineColor: accent }}
            />
          </div>
          <Button
            data-wf="i-1-0-3"
            data-testid="apply-filters-select"
            type="submit"
            className={"min-h-[44px] border-2 px-4 text-sm font-semibold " + focus}
            style={{
              backgroundColor: "#ffffff",
              color: ink,
              borderColor: ink,
              borderRadius: brand.radius,
              outlineColor: accent,
            }}
          >
            <Filter size={14} aria-hidden="true" /> Apply filters
          </Button>
          <Button
            data-wf="i-1-0-4"
            data-testid="clear-filters-select"
            type="button"
            onClick={clearFilters}
            className={"min-h-[44px] border-2 border-transparent px-4 text-sm underline " + focus}
            style={{
              backgroundColor: "transparent",
              color: neutral,
              borderRadius: brand.radius,
              outlineColor: accent,
            }}
          >
            Clear filters
          </Button>
        </div>
        {rangeError ? (
          <p className="mt-3 flex items-start gap-1 text-[13px]" style={{ color: accent }}>
            <AlertCircle size={14} aria-hidden="true" className="mt-0.5" />
            {rangeError}
          </p>
        ) : null}
      </form>

      <section
        data-wf="b-2-0"
        data-testid="total-shown-usd-1-248-50-18-expense-card"
        className="mt-4 flex flex-wrap items-end justify-between gap-4 border-2 px-5 py-4"
        style={{ borderColor: ink }}
      >
        <div>
          <h2 className={label} style={{ color: neutral }}>
            Total shown
          </h2>
          <p
            className="mt-2 text-[36px] font-semibold leading-none tracking-tight"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            <span className="mr-2 align-top text-[15px] font-normal" style={{ color: neutral }}>
              {CURRENCY}
            </span>
            {fmtMoney(total)}
          </p>
        </div>
        <div className="text-left sm:text-right" style={{ fontVariantNumeric: "tabular-nums" }}>
          <p className="text-[15px] font-semibold">
            {visible.length} {visible.length === 1 ? "expense" : "expenses"}
          </p>
          <p className="mt-1 text-sm" style={{ color: neutral }}>
            {rangeLabel}, {catLabel}
          </p>
          {filtersOn ? (
            <p
              className="mt-2 inline-block border-2 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em]"
              style={{ borderColor: accent, color: accent }}
            >
              Filters on
            </p>
          ) : null}
        </div>
      </section>

      <section data-wf="b-3-0" className="mt-6">
        <h2
          className="text-[18px] font-semibold tracking-tight"
          style={{ fontFamily: brand.fontHeading }}
        >
          Your expenses
        </h2>

        {listState === "error" ? (
          <div className="mt-3 border-2 p-6" style={{ borderColor: ink }}>
            <h3 className="flex items-center gap-2 text-[16px] font-semibold">
              <AlertCircle size={18} aria-hidden="true" style={{ color: accent }} /> We could not
              load your expenses
            </h3>
            <p className="mt-2 max-w-[60ch] text-sm" style={{ color: neutral }}>
              The request timed out before your ledger came back. Your filters are still set,
              nothing was lost.
            </p>
            <Button
              onClick={() => setListState("ready")}
              className={"mt-4 min-h-[44px] border-2 px-4 text-sm font-semibold " + focus}
              style={{
                backgroundColor: ink,
                color: "#ffffff",
                borderColor: ink,
                borderRadius: brand.radius,
                outlineColor: accent,
              }}
            >
              Try again
            </Button>
          </div>
        ) : listState === "loading" ? (
          <div className="mt-3 border-2" aria-busy="true" style={{ borderColor: ink }}>
            <p
              className="border-b-2 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{ borderColor: ink, color: neutral }}
            >
              Recalculating the total
            </p>
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 px-4 py-3"
                style={{ borderBottom: "1px solid " + hair }}
              >
                <span className="wf-skel h-3 w-24" style={{ backgroundColor: ink }} />
                <span className="wf-skel h-3 w-20" style={{ backgroundColor: ink }} />
                <span className="wf-skel h-3 flex-1" style={{ backgroundColor: ink }} />
                <span className="wf-skel h-3 w-16" style={{ backgroundColor: ink }} />
              </div>
            ))}
          </div>
        ) : visible.length > 0 ? (
          <div className="mt-3 overflow-x-auto border-2" style={{ borderColor: ink }}>
            <Table
              data-testid="your-expenses-table"
              className="w-full min-w-[640px] text-left text-[14px]"
              style={{ fontVariantNumeric: "tabular-nums", borderCollapse: "collapse" }}
            >
              <THead>
                <TR style={{ borderBottom: "2px solid " + ink }}>
                  <TH
                    data-wf="i-3-0-0"
                    scope="col"
                    className="px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: neutral }}
                  >
                    Date
                  </TH>
                  <TH
                    data-wf="i-3-0-1"
                    scope="col"
                    className="px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: neutral }}
                  >
                    Category
                  </TH>
                  <TH
                    data-wf="i-3-0-2"
                    scope="col"
                    className="px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: neutral }}
                  >
                    Note
                  </TH>
                  <TH
                    data-wf="i-3-0-3"
                    scope="col"
                    className="px-4 py-2 text-right text-[11px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: neutral }}
                  >
                    Amount ({CURRENCY})
                  </TH>
                  <TH
                    data-wf="i-3-0-4"
                    scope="col"
                    className="px-4 py-2 text-right text-[11px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: neutral }}
                  >
                    Actions
                  </TH>
                </TR>
              </THead>
              <TBody>
                {visible.map((e) => (
                  <TR
                    key={e.id}
                    className={e.id === newId ? "wf-row" : ""}
                    style={{
                      borderBottom: "1px solid " + hair,
                      outline: rowConfirm === e.id ? "2px solid " + accent : "none",
                    }}
                  >
                    <TD className="whitespace-nowrap px-4 py-3">{fmtDate(e.expense_date)}</TD>
                    <TD className="whitespace-nowrap px-4 py-3">{catName(e.category_id)}</TD>
                    <TD className="px-4 py-3">
                      {e.note ? e.note : <span style={{ color: neutral }}>No note</span>}
                    </TD>
                    <TD className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                      {fmtMoney(e.amount)}
                    </TD>
                    <TD data-wf="i-3-0-4" className="whitespace-nowrap px-4 py-2 text-right">
                      {rowConfirm === e.id ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="text-[13px]" style={{ color: accent }}>
                            Delete this expense? This cannot be undone.
                          </span>
                          <button
                            type="button"
                            onClick={() => remove(e.id)}
                            className={
                              "min-h-[40px] border-2 px-3 text-[13px] font-semibold " + focus
                            }
                            style={{
                              backgroundColor: accent,
                              color: "#ffffff",
                              borderColor: accent,
                              outlineColor: ink,
                            }}
                          >
                            Yes, delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setRowConfirm(null)}
                            className={"min-h-[40px] border-2 px-3 text-[13px] " + focus}
                            style={{ borderColor: ink, outlineColor: accent }}
                          >
                            Keep it
                          </button>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(e)}
                            className={
                              "inline-flex min-h-[40px] items-center gap-1 border-2 px-3 text-[13px] " +
                              focus
                            }
                            style={{ borderColor: ink, outlineColor: accent }}
                          >
                            <Edit size={14} aria-hidden="true" /> Edit
                            <span className="sr-only">
                              {" " + fmtDate(e.expense_date) + ", " + catName(e.category_id)}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setRowConfirm(e.id)}
                            className={
                              "inline-flex min-h-[40px] items-center gap-1 border-2 border-transparent px-2 text-[13px] " +
                              focus
                            }
                            style={{ color: neutral, outlineColor: accent }}
                          >
                            <Trash size={14} aria-hidden="true" /> Delete
                            <span className="sr-only">
                              {" " + fmtDate(e.expense_date) + ", " + catName(e.category_id)}
                            </span>
                          </button>
                        </span>
                      )}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </div>
        ) : null}
      </section>

      {listState === "ready" && visible.length === 0 ? (
        <section data-wf="b-4-0" className="mt-3 border-2 p-8" style={{ borderColor: ink }}>
          {expenses.length === 0 ? (
            <div data-testid="no-expenses-yet-add-your-first-exp-empty">
              <Empty
                title="No expenses yet — add your first expense"
                description="Log what you spent, from a flat white to the rent. The first entry takes about ten seconds."
                action={
                  <Button
                    onClick={openAdd}
                    className={"min-h-[44px] border-2 px-5 text-sm font-semibold " + focus}
                    style={{
                      backgroundColor: ink,
                      color: "#ffffff",
                      borderColor: ink,
                      borderRadius: brand.radius,
                      outlineColor: accent,
                    }}
                  >
                    <Plus size={16} aria-hidden="true" /> Add your first expense
                  </Button>
                }
              />
            </div>
          ) : (
            <Empty
              title="No expenses match your filters"
              description={
                "No expenses from " +
                rangeLabel +
                " in " +
                catLabel +
                ". The total above reads " +
                CURRENCY +
                " 0.00."
              }
              action={
                <Button
                  onClick={clearFilters}
                  className={"min-h-[44px] border-2 px-5 text-sm font-semibold " + focus}
                  style={{
                    backgroundColor: "#ffffff",
                    color: ink,
                    borderColor: ink,
                    borderRadius: brand.radius,
                    outlineColor: accent,
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          )}
        </section>
      ) : null}

      {modal ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
          style={{ backgroundColor: "rgba(17,17,17,0.45)" }}
        >
          <div
            data-wf="b-5-0"
            data-testid="edit-expense-modal"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="exp-modal-title"
            onKeyDown={trapTab}
            className="wf-panel max-h-full w-full max-w-[560px] overflow-y-auto border-2 bg-white p-5 sm:p-6"
            style={{ borderColor: ink }}
          >
            <div
              className="flex items-start justify-between gap-4 border-b-2 pb-3"
              style={{ borderColor: ink }}
            >
              <h2
                id="exp-modal-title"
                className="text-[22px] font-bold tracking-tight"
                style={{ fontFamily: brand.fontHeading }}
              >
                {modal.mode === "add" ? "Add expense" : "Edit expense"}
              </h2>
              <button
                type="button"
                aria-label="Close without saving"
                onClick={closeModal}
                className={"p-2 " + focus}
                style={{ outlineColor: accent }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={save} noValidate className="mt-4 space-y-4">
              <div>
                <Label htmlFor="m-amount" className="mb-1 block text-[13px] font-semibold">
                  Amount ({CURRENCY})
                </Label>
                <p className="mb-1 text-[13px]" style={{ color: neutral }}>
                  Recorded in your default currency, with no conversion.
                </p>
                <Input
                  data-wf="i-5-0-0"
                  id="m-amount"
                  ref={firstField}
                  inputMode="decimal"
                  value={values.amount}
                  onChange={(ev) => setValues({ ...values, amount: ev.target.value })}
                  aria-invalid={errors.amount ? "true" : undefined}
                  aria-describedby={errors.amount ? "err-amount" : undefined}
                  className={inputBase}
                  style={{
                    borderColor: errors.amount ? accent : ink,
                    borderRadius: brand.radius,
                    outlineColor: accent,
                    fontVariantNumeric: "tabular-nums",
                  }}
                />
                {fieldErr(errors.amount, "err-amount")}
              </div>

              <div>
                <Label htmlFor="m-date" className="mb-1 block text-[13px] font-semibold">
                  Date
                </Label>
                <Input
                  data-wf="i-5-0-1"
                  id="m-date"
                  type="date"
                  value={values.expense_date}
                  onChange={(ev) => setValues({ ...values, expense_date: ev.target.value })}
                  aria-invalid={errors.expense_date ? "true" : undefined}
                  aria-describedby={errors.expense_date ? "err-date" : undefined}
                  className={inputBase}
                  style={{
                    borderColor: errors.expense_date ? accent : ink,
                    borderRadius: brand.radius,
                    outlineColor: accent,
                    fontVariantNumeric: "tabular-nums",
                  }}
                />
                {fieldErr(errors.expense_date, "err-date")}
              </div>

              <div>
                <Label htmlFor="m-cat" className="mb-1 block text-[13px] font-semibold">
                  Category
                </Label>
                <Select
                  data-wf="i-5-0-2"
                  id="m-cat"
                  value={values.category_id}
                  onChange={(ev) => setValues({ ...values, category_id: ev.target.value })}
                  options={catOptions}
                  aria-invalid={errors.category_id ? "true" : undefined}
                  aria-describedby={errors.category_id ? "err-cat" : undefined}
                  className={inputBase}
                  style={{
                    borderColor: errors.category_id ? accent : ink,
                    borderRadius: brand.radius,
                    outlineColor: accent,
                  }}
                />
                {fieldErr(errors.category_id, "err-cat")}
              </div>

              <div>
                <Label htmlFor="m-note" className="mb-1 block text-[13px] font-semibold">
                  Note (optional)
                </Label>
                <p className="mb-1 text-[13px]" style={{ color: neutral }}>
                  What it was for, so it still makes sense in March.
                </p>
                <Textarea
                  data-wf="i-5-0-3"
                  id="m-note"
                  rows={2}
                  maxLength={140}
                  value={values.note}
                  onChange={(ev) => setValues({ ...values, note: ev.target.value })}
                  className={inputBase}
                  style={{ borderColor: ink, borderRadius: brand.radius, outlineColor: accent }}
                />
              </div>

              {modalConfirm ? (
                <div className="wf-row border-2 p-3" style={{ borderColor: accent }}>
                  <p className="text-[14px]" style={{ color: accent }}>
                    Delete this expense? This cannot be undone.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => remove(modal.id)}
                      className={"min-h-[44px] border-2 px-4 text-sm font-semibold " + focus}
                      style={{
                        backgroundColor: accent,
                        color: "#ffffff",
                        borderColor: accent,
                        outlineColor: ink,
                      }}
                    >
                      Yes, delete it
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalConfirm(false)}
                      className={"min-h-[44px] border-2 px-4 text-sm " + focus}
                      style={{ borderColor: ink, outlineColor: accent }}
                    >
                      Keep expense
                    </button>
                  </div>
                </div>
              ) : null}

              <div
                className="grid gap-2 border-t-2 pt-4 sm:grid-cols-3"
                style={{ borderColor: ink }}
              >
                <Button
                  data-wf="b-6-0"
                  data-testid="save-expense-btn"
                  type="submit"
                  disabled={saving}
                  className={
                    "min-h-[44px] w-full border-2 px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 " +
                    focus
                  }
                  style={{
                    backgroundColor: ink,
                    color: "#ffffff",
                    borderColor: ink,
                    borderRadius: brand.radius,
                    outlineColor: accent,
                  }}
                >
                  Save expense
                </Button>
                <Button
                  data-wf="b-6-1"
                  data-testid="cancel-btn"
                  type="button"
                  onClick={closeModal}
                  className={"min-h-[44px] w-full border-2 px-4 text-sm " + focus}
                  style={{
                    backgroundColor: "#ffffff",
                    color: ink,
                    borderColor: ink,
                    borderRadius: brand.radius,
                    outlineColor: accent,
                  }}
                >
                  Cancel
                </Button>
                <Button
                  data-wf="b-6-2"
                  data-testid="delete-expense-btn"
                  type="button"
                  disabled={modal.mode === "add"}
                  onClick={() => setModalConfirm(true)}
                  className={
                    "min-h-[44px] w-full border-2 px-4 text-sm disabled:cursor-not-allowed disabled:opacity-40 " +
                    focus
                  }
                  style={{
                    backgroundColor: "#ffffff",
                    color: modal.mode === "add" ? neutral : accent,
                    borderColor: modal.mode === "add" ? hair : accent,
                    borderRadius: brand.radius,
                    outlineColor: accent,
                  }}
                >
                  Delete expense
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <p className="mt-6 text-sm">
        <button
          data-wf="b-7-0"
          data-testid="need-another-category-manage-catego-link"
          type="button"
          onClick={() => navigate("categories")}
          className={"font-semibold underline underline-offset-2 " + focus}
          style={{ color: ink, outlineColor: accent }}
        >
          Need another category? Manage categories
        </button>
      </p>
    </div>
  );
}
