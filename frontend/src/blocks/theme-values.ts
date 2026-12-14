import type { SlotTheme } from "./types";

export const slotTheme: SlotTheme = {
  AuthForm: {
    error: "text-xs text-red-600",
    field: "flex flex-col gap-1",
    form: "flex flex-col gap-3",
    input:
      "h-9 px-2 text-sm bg-[var(--brand-surface)] text-[var(--brand-fg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] outline-none hover:bg-[var(--brand-hover)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    label:
      "text-[11px] uppercase tracking-widest text-[var(--brand-fg-muted)] font-[family-name:var(--brand-font-heading)]",
    link: "text-sm underline underline-offset-2 text-[var(--brand-fg)] hover:text-[var(--brand-accent)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    notice:
      "mt-3 p-2 text-xs text-[var(--brand-fg-muted)] border-2 border-[var(--brand-border)] rounded-[var(--brand-radius)]",
    root: "w-full max-w-sm mx-auto p-6 bg-[var(--brand-bg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] font-[family-name:var(--brand-font-body)]",
    sso: "mt-4 flex flex-col gap-2 border-t-2 border-[var(--brand-border)] pt-4",
    ssoButton:
      "h-9 w-full px-3 text-sm bg-[var(--brand-surface)] text-[var(--brand-fg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] hover:bg-[var(--brand-hover)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    submit:
      "h-9 w-full px-3 text-sm uppercase tracking-widest bg-[var(--brand-primary)] text-[var(--brand-bg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] hover:bg-[var(--brand-neutral)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2",
    title:
      "mb-5 text-xl font-semibold tracking-tight text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)]",
  },
  DataForm: {
    actions: "flex items-center justify-end gap-2 pt-3 border-t-2 border-[var(--brand-border)]",
    checkbox:
      "h-4 w-4 accent-[var(--brand-primary)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] hover:bg-[var(--brand-hover)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    error: "text-xs text-red-600",
    field: "flex flex-col gap-1",
    input:
      "h-9 px-2 text-sm bg-[var(--brand-surface)] text-[var(--brand-fg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] outline-none hover:bg-[var(--brand-hover)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    label:
      "text-[11px] uppercase tracking-widest text-[var(--brand-fg-muted)] font-[family-name:var(--brand-font-heading)]",
    notice:
      "p-2 text-xs text-[var(--brand-fg-muted)] border-2 border-[var(--brand-border)] rounded-[var(--brand-radius)]",
    root: "w-full bg-[var(--brand-bg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] p-5 flex flex-col gap-3 font-[family-name:var(--brand-font-body)]",
    select:
      "h-9 px-2 text-sm bg-[var(--brand-surface)] text-[var(--brand-fg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] outline-none hover:bg-[var(--brand-hover)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    submit:
      "h-9 px-4 text-sm uppercase tracking-widest bg-[var(--brand-primary)] text-[var(--brand-bg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] hover:bg-[var(--brand-neutral)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2",
    textarea:
      "min-h-24 p-2 text-sm bg-[var(--brand-surface)] text-[var(--brand-fg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] outline-none hover:bg-[var(--brand-hover)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
  },
  DataList: {
    action:
      "h-8 px-2 text-xs uppercase tracking-widest bg-[var(--brand-surface)] text-[var(--brand-fg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] hover:bg-[var(--brand-hover)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    badge:
      "px-1.5 py-0.5 text-[10px] uppercase tracking-widest text-[var(--brand-accent)] border-2 border-[var(--brand-accent)] rounded-[var(--brand-radius)]",
    empty: "px-3 py-10 text-center text-sm text-[var(--brand-fg-muted)]",
    error: "px-3 py-4 text-sm text-red-600",
    image:
      "h-9 w-9 object-cover border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)]",
    item: "flex items-center gap-3 px-3 py-2 hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)]",
    itemMeta: "ml-auto text-xs tabular-nums text-[var(--brand-fg-muted)]",
    itemSubtitle: "text-xs text-[var(--brand-fg-muted)]",
    itemTitle:
      "text-sm font-semibold tracking-tight text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)]",
    list: "divide-y divide-[var(--brand-border)]",
    root: "w-full bg-[var(--brand-bg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] font-[family-name:var(--brand-font-body)]",
    search:
      "h-8 w-full px-2 text-sm bg-[var(--brand-surface)] text-[var(--brand-fg)] border-b-2 border-[var(--brand-primary)] rounded-none outline-none hover:bg-[var(--brand-hover)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    skeleton:
      "h-10 w-full my-1 bg-[var(--brand-hover)] rounded-[var(--brand-radius)] animate-pulse",
  },
  DataTable: {
    cell: "px-3 py-1.5 align-middle tabular-nums text-[var(--brand-fg)]",
    empty: "px-3 py-10 text-center text-sm text-[var(--brand-fg-muted)]",
    error: "px-3 py-4 text-sm text-red-600",
    filter:
      "h-8 px-2 text-sm bg-[var(--brand-surface)] text-[var(--brand-fg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] outline-none hover:bg-[var(--brand-hover)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    head: "border-b-2 border-[var(--brand-primary)]",
    headCell:
      "px-3 py-2 text-left text-[11px] uppercase tracking-widest text-[var(--brand-fg)] font-[family-name:var(--brand-font-heading)]",
    pageButton:
      "h-8 min-w-8 px-2 text-sm tabular-nums bg-[var(--brand-surface)] text-[var(--brand-fg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] hover:bg-[var(--brand-hover)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] disabled:opacity-40",
    pagination:
      "flex items-center justify-end gap-1 px-3 py-2 border-t-2 border-[var(--brand-primary)]",
    root: "w-full bg-[var(--brand-bg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] font-[family-name:var(--brand-font-body)]",
    row: "border-b border-[var(--brand-border)] hover:bg-[var(--brand-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)]",
    search:
      "h-8 w-56 px-2 text-sm bg-[var(--brand-surface)] text-[var(--brand-fg)] border-2 border-[var(--brand-primary)] rounded-[var(--brand-radius)] outline-none hover:bg-[var(--brand-hover)] focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]",
    skeleton: "h-4 w-full my-2 bg-[var(--brand-hover)] rounded-[var(--brand-radius)] animate-pulse",
    table: "w-full border-collapse text-sm tabular-nums text-[var(--brand-fg)]",
    toolbar:
      "flex items-center justify-between gap-2 px-3 py-2 border-b-2 border-[var(--brand-primary)]",
  },
};
