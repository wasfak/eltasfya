"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Boxes,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  ImageOff,
  Images,
  LayoutGrid,
  Loader2,
  PackageX,
  Rows3,
  Search,
  Sparkles,
  Trophy,
  Undo2,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TawalefRow, TawalefStatus } from "@/lib/tawalef/model";

// The day توالف went live — the من filter starts here by default.
const LAUNCH_DAY = "2026-10-31";
const SPARK_DAYS = 14;

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Cairo",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const timeFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Cairo",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const money = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const price = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

// Cost of a row: buy price × qty. The price is per box, so only علبة rows can
// be valued; strips (شريط) have no per-strip price in the data.
function rowValue(r: TawalefRow): number | null {
  return r.unit === "علبة" ? r.buyPrice * r.qty : null;
}

// yyyy-mm-dd in Cairo time, for the date filters and daily buckets.
function cairoDay(d: string | Date): string {
  return new Date(d).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
}

function timeAgo(iso: string, now: number): string {
  const mins = Math.round((now - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "الآن";
  if (mins < 60) return `منذ ${mins} دقيقة`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `منذ ${hrs} ساعة`;
  return `منذ ${Math.round(hrs / 24)} يوم`;
}

// Animates a number toward `target` (ease-out), restarting from wherever it is.
function useCountUp(target: number, ms = 900): number {
  const [value, setValue] = useState(0);
  const current = useRef(0);
  useEffect(() => {
    const from = current.current;
    if (
      from === target ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      current.current = target;
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const v = from + (target - from) * (1 - Math.pow(1 - t, 3));
      current.current = v;
      setValue(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

function CountUp({ value }: { value: number }) {
  return <>{money.format(useCountUp(value))}</>;
}

function Sparkline({ points }: { points: number[] }) {
  const max = Math.max(1, ...points);
  const w = 120;
  const h = 36;
  const step = w / Math.max(1, points.length - 1);
  const coords = points.map((p, i) => [i * step, h - 3 - (p / max) * (h - 6)]);
  const line = coords.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-9 w-28" aria-hidden="true">
      <defs>
        <linearGradient id="tw-spark" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#tw-spark)" />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
        className="tw-draw"
        style={{ animation: "tw-draw 1.2s ease-out both" }}
      />
    </svg>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  suffix,
  hint,
  spark,
  delay,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  suffix?: string;
  hint?: string;
  spark?: number[];
  delay: number;
}) {
  return (
    <div
      className="tw-fade-up group relative overflow-hidden rounded-3xl border border-border/60 bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-wine-900/10"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -left-16 h-40 w-40 rounded-full bg-wine-500/10 blur-2xl transition duration-500 group-hover:bg-wine-500/20"
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-wine-500 to-wine-700 text-white shadow-md shadow-wine-700/30">
              <Icon className="h-4 w-4" />
            </span>
            {label}
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums">
            <CountUp value={value} />
            {suffix && (
              <span className="mr-1 text-sm font-medium text-muted-foreground">
                {suffix}
              </span>
            )}
          </p>
          {hint && (
            <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>
          )}
        </div>
        {spark && (
          <div className="mt-1 text-wine-600 dark:text-wine-400">
            <Sparkline points={spark} />
          </div>
        )}
      </div>
    </div>
  );
}

function Leaderboard({
  icon: Icon,
  title,
  items,
  delay,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  items: { label: string; value: number; count: number }[];
  delay: number;
}) {
  const max = Math.max(1, ...items.map((i) => i.value || i.count));
  return (
    <div
      className="tw-fade-up rounded-3xl border border-border/60 bg-card p-5 shadow-sm"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mb-4 flex items-center gap-2">
        <Icon className="h-4 w-4 text-wine-600 dark:text-wine-400" />
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      {items.length === 0 ? (
        <p className="py-6 text-center text-xs text-muted-foreground">
          لا توجد بيانات
        </p>
      ) : (
        <ol className="space-y-3">
          {items.map((it, i) => (
            <li key={it.label} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 truncate">
                  <span
                    className={cn(
                      "grid h-5 w-5 shrink-0 place-items-center rounded-md text-[10px] font-bold",
                      i === 0
                        ? "bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="truncate font-medium">{it.label}</span>
                </span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {it.value ? `${money.format(it.value)} ج` : ""}
                  <span className="mr-1.5 rounded-full bg-muted px-1.5 py-0.5">
                    {it.count}
                  </span>
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-wine-400 to-wine-700 transition-[width] duration-700 ease-out"
                  style={{ width: `${((it.value || it.count) / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

const STATUS_META: Record<
  TawalefStatus,
  { label: string; icon: React.ComponentType<{ className?: string }>; className: string }
> = {
  pending: {
    label: "قيد المراجعة",
    icon: Clock3,
    className: "bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-400",
  },
  approved: {
    label: "مقبول",
    icon: Check,
    className: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-400",
  },
  declined: {
    label: "مرفوض",
    icon: X,
    className: "bg-wine-500/10 text-wine-700 ring-wine-500/25 dark:text-wine-400",
  },
};

function StatusBadge({ status }: { status: TawalefStatus }) {
  const m = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
        m.className,
      )}
    >
      <m.icon className="h-3.5 w-3.5" />
      {m.label}
    </span>
  );
}

// Approve / decline buttons for a pending report; for a decided one, its badge,
// who decided, and an undo back to pending.
function Decision({
  row,
  busy,
  onApprove,
  onDecline,
  onReset,
  dark,
}: {
  row: TawalefRow;
  busy: boolean;
  onApprove: () => void;
  onDecline: () => void;
  onReset: () => void;
  dark?: boolean;
}) {
  if (busy)
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-xs", dark ? "text-white/70" : "text-muted-foreground")}>
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        جاري الحفظ…
      </span>
    );
  if (row.status === "pending")
    return (
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onApprove}
          className="inline-flex h-8 items-center gap-1 rounded-xl bg-emerald-600 px-3 text-xs font-semibold text-white shadow-sm shadow-emerald-700/20 transition hover:bg-emerald-700 active:scale-95 cursor-pointer"
        >
          <Check className="h-3.5 w-3.5" />
          قبول
        </button>
        <button
          type="button"
          onClick={onDecline}
          className={cn(
            "inline-flex h-8 items-center gap-1 rounded-xl px-3 text-xs font-semibold ring-1 transition active:scale-95 cursor-pointer",
            dark
              ? "bg-white/10 text-white ring-white/20 hover:bg-wine-600"
              : "bg-background text-wine-700 ring-wine-500/30 hover:bg-wine-600 hover:text-white dark:text-wine-400",
          )}
        >
          <X className="h-3.5 w-3.5" />
          رفض
        </button>
      </div>
    );
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5">
        <StatusBadge status={row.status} />
        <button
          type="button"
          onClick={onReset}
          title="إرجاع إلى قيد المراجعة"
          aria-label="تراجع"
          className={cn(
            "grid h-7 w-7 place-items-center rounded-lg transition cursor-pointer",
            dark ? "text-white/60 hover:bg-white/10 hover:text-white" : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
      </div>
      {row.decisionNote && (
        <p className={cn("max-w-48 text-[11px] leading-4", dark ? "text-white/70" : "text-muted-foreground")}>
          السبب: {row.decisionNote}
        </p>
      )}
      {row.decidedBy && (
        <p className={cn("text-[10px]", dark ? "text-white/50" : "text-muted-foreground/80")}>
          {row.decidedBy}
        </p>
      )}
    </div>
  );
}

const REASON_MAX = 300;

function DeclineDialog({
  row,
  onCancel,
  onConfirm,
}: {
  row: TawalefRow;
  onCancel: () => void;
  onConfirm: (note: string) => void;
}) {
  const [note, setNote] = useState("");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
      className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4 backdrop-blur-sm"
      style={{ animation: "tw-zoom-in 0.15s ease-out both" }}
    >
      <form
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm(note.trim());
        }}
        className="w-full max-w-md overflow-hidden rounded-3xl bg-card shadow-2xl"
      >
        <div className="bg-gradient-to-l from-wine-800 to-wine-600 p-5 text-white">
          <p className="flex items-center gap-2 text-lg font-bold">
            <X className="h-5 w-5" />
            رفض البلاغ
          </p>
          <p dir="auto" className="mt-1 truncate text-sm text-white/75">
            {row.itemName} · {row.branchName}
          </p>
        </div>
        <div className="space-y-2 p-5">
          <label htmlFor="decline-note" className="text-sm font-medium">
            سبب الرفض <span className="font-normal text-muted-foreground">(اختياري — يظهر للفرع)</span>
          </label>
          <textarea
            id="decline-note"
            autoFocus
            rows={3}
            maxLength={REASON_MAX}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="مثال: الصورة غير واضحة، برجاء إعادة التصوير"
            className="w-full resize-none rounded-2xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus-visible:border-wine-500/50 focus-visible:ring-4 focus-visible:ring-wine-500/10"
          />
          <p className="text-left text-[11px] text-muted-foreground tabular-nums">
            {note.length} / {REASON_MAX}
          </p>
        </div>
        <div className="flex gap-2 border-t bg-muted/30 p-4">
          <button
            type="submit"
            className="h-10 flex-1 rounded-2xl bg-wine-600 text-sm font-semibold text-white transition hover:bg-wine-700 cursor-pointer"
          >
            تأكيد الرفض
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="h-10 rounded-2xl px-4 text-sm font-medium text-muted-foreground transition hover:bg-muted cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      </form>
    </div>
  );
}

type Viewer = { photos: string[]; index: number; row: TawalefRow };

export default function TawalefTable({
  rows: initialRows,
  capped,
  now,
}: {
  rows: TawalefRow[];
  capped: boolean;
  now: number; // server render time, so server and client agree
}) {
  // Local copy so a decision updates the row in place.
  const [rows, setRows] = useState(initialRows);
  const [statusFilter, setStatusFilter] = useState<TawalefStatus | "all">("all");
  const [saving, setSaving] = useState<Set<string>>(new Set());
  const [declining, setDeclining] = useState<TawalefRow | null>(null);
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [branch, setBranch] = useState("");
  const [responsible, setResponsible] = useState("");
  const [from, setFrom] = useState(LAUNCH_DAY);
  const [to, setTo] = useState("");
  const [view, setView] = useState<"table" | "cards">("table");
  const [viewer, setViewer] = useState<Viewer | null>(null);

  // Remember the chosen view per browser.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("tawalef-view");
      if (saved === "table" || saved === "cards") setView(saved);
    } catch {}
  }, []);
  function chooseView(v: "table" | "cards") {
    setView(v);
    try {
      localStorage.setItem("tawalef-view", v);
    } catch {}
  }

  const branches = useMemo(
    () => [...new Set(rows.map((r) => r.branchName))].filter(Boolean).sort(),
    [rows],
  );
  const responsibles = useMemo(
    () => [...new Set(rows.map((r) => r.responsible))].filter(Boolean).sort(),
    [rows],
  );

  // Rows matching every filter except status — the status tabs count these.
  const matching = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (branch && r.branchName !== branch) return false;
      if (responsible && r.responsible !== responsible) return false;
      const day = cairoDay(r.createdAt);
      if (from && day < from) return false;
      if (to && day > to) return false;
      if (
        q &&
        !r.code.toLowerCase().includes(q) &&
        !r.itemName.toLowerCase().includes(q) &&
        !r.note.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [rows, query, branch, responsible, from, to]);

  const statusCounts = useMemo(() => {
    const c = { all: matching.length, pending: 0, approved: 0, declined: 0 };
    for (const r of matching) c[r.status]++;
    return c;
  }, [matching]);

  const filtered = useMemo(
    () =>
      statusFilter === "all"
        ? matching
        : matching.filter((r) => r.status === statusFilter),
    [matching, statusFilter],
  );

  async function decide(row: TawalefRow, status: TawalefStatus, note = "") {
    setDecisionError(null);
    setSaving((s) => new Set(s).add(row.id));
    try {
      const res = await fetch(`/api/tawalef/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, note }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "تعذر الحفظ");
      const patch = data as Pick<
        TawalefRow,
        "status" | "decisionNote" | "decidedBy" | "decidedAt"
      >;
      setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, ...patch } : r)));
      setViewer((v) =>
        v && v.row.id === row.id ? { ...v, row: { ...v.row, ...patch } } : v,
      );
    } catch (err) {
      setDecisionError(
        `${row.itemName}: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      setSaving((s) => {
        const next = new Set(s);
        next.delete(row.id);
        return next;
      });
    }
  }

  function decisionFor(row: TawalefRow, dark?: boolean) {
    return (
      <Decision
        row={row}
        busy={saving.has(row.id)}
        onApprove={() => decide(row, "approved")}
        onDecline={() => setDeclining(row)}
        onReset={() => decide(row, "pending")}
        dark={dark}
      />
    );
  }

  const stats = useMemo(() => {
    let value = 0;
    let unvalued = 0;
    let photos = 0;
    const byBranch = new Map<string, { value: number; count: number }>();
    const byResp = new Map<string, { value: number; count: number }>();
    const byDay = new Map<string, number>();
    for (const r of filtered) {
      const v = rowValue(r) ?? 0;
      if (rowValue(r) === null) unvalued++;
      value += v;
      photos += r.photos.length;
      const b = byBranch.get(r.branchName) ?? { value: 0, count: 0 };
      byBranch.set(r.branchName, { value: b.value + v, count: b.count + 1 });
      const key = r.responsible || "بدون مسؤول";
      const p = byResp.get(key) ?? { value: 0, count: 0 };
      byResp.set(key, { value: p.value + v, count: p.count + 1 });
      const d = cairoDay(r.createdAt);
      byDay.set(d, (byDay.get(d) ?? 0) + 1);
    }
    // Last SPARK_DAYS days (Cairo), oldest → newest.
    const days: string[] = [];
    for (let i = SPARK_DAYS - 1; i >= 0; i--)
      days.push(cairoDay(new Date(now - i * 86400000)));
    const top = (m: Map<string, { value: number; count: number }>) =>
      [...m]
        .map(([label, s]) => ({ label, ...s }))
        .sort((a, b) => b.value - a.value || b.count - a.count)
        .slice(0, 5);
    return {
      count: filtered.length,
      qty: filtered.reduce((s, r) => s + r.qty, 0),
      value,
      unvalued,
      photos,
      branches: byBranch.size,
      topBranches: top(byBranch),
      topResp: top(byResp),
      daily: days.map((d) => byDay.get(d) ?? 0),
      todayCount: byDay.get(cairoDay(new Date(now))) ?? 0,
    };
  }, [filtered, now]);

  const recentPhotos = useMemo(
    () =>
      filtered
        .filter((r) => r.photos.length)
        .slice(0, 8)
        .map((r) => ({ row: r, src: r.photos[0] })),
    [filtered],
  );

  const latest = rows[0];
  const hasFilters =
    query || branch || responsible || from !== LAUNCH_DAY || to;

  function clearFilters() {
    setQuery("");
    setBranch("");
    setResponsible("");
    setFrom(LAUNCH_DAY);
    setTo("");
  }

  function openViewer(row: TawalefRow, index = 0) {
    if (row.photos.length) setViewer({ photos: row.photos, index, row });
  }

  function step(delta: number) {
    setViewer((v) =>
      v
        ? { ...v, index: (v.index + delta + v.photos.length) % v.photos.length }
        : v,
    );
  }

  // Lightbox keyboard: Esc closes, arrows step through photos (RTL-aware).
  useEffect(() => {
    if (!viewer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setViewer(null);
      if (e.key === "ArrowLeft") step(1);
      if (e.key === "ArrowRight") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [viewer]);

  return (
    <div className="space-y-6">
      {/* ── hero ──────────────────────────────────────────────────────── */}
      <section className="tw-fade-up relative isolate overflow-hidden rounded-[2rem] bg-wine-900 px-6 py-8 text-white shadow-2xl shadow-wine-900/30 sm:px-10 sm:py-10">
        {/* aurora */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 overflow-hidden"
        >
          <div
            className="tw-aurora absolute -top-1/3 -right-1/4 h-[140%] w-[70%] rounded-full bg-wine-500/60 blur-3xl"
            style={{ animation: "tw-aurora 14s ease-in-out infinite" }}
          />
          <div
            className="tw-aurora absolute -bottom-1/2 -left-1/4 h-[130%] w-[60%] rounded-full bg-rose-400/30 blur-3xl"
            style={{ animation: "tw-aurora 18s ease-in-out infinite reverse" }}
          />
          <div
            className="tw-aurora absolute top-1/4 left-1/3 h-2/3 w-1/3 rounded-full bg-amber-300/15 blur-3xl"
            style={{ animation: "tw-aurora 22s ease-in-out infinite" }}
          />
          {/* fine grid */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
              backgroundSize: "32px 32px",
              maskImage:
                "radial-gradient(ellipse at center, black 30%, transparent 75%)",
            }}
          />
        </div>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/20 backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span
                    className="absolute inline-flex h-full w-full rounded-full bg-emerald-400"
                    style={{
                      animation:
                        "tw-ping 1.6s cubic-bezier(0,0,0.2,1) infinite",
                    }}
                  />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                مباشر من الفروع
              </span>
              {latest && (
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/80 ring-1 ring-white/15 backdrop-blur">
                  آخر بلاغ {timeAgo(latest.createdAt, now)} ·{" "}
                  {latest.branchName}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-md">
                <PackageX className="h-7 w-7" />
              </span>
              <div>
                <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
                  توالف
                </h1>
                <p className="mt-1 text-sm text-white/70">
                  كل صنف تالف في الفروع — بالصورة والكمية والقيمة، لحظة بلحظة.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur-md lg:min-w-72">
            <p className="flex items-center gap-1.5 text-xs text-white/70">
              <Sparkles className="h-3.5 w-3.5" />
              إجمالي قيمة التوالف
            </p>
            <p className="mt-1 text-4xl font-black tracking-tight tabular-nums sm:text-5xl">
              <CountUp value={stats.value} />
              <span className="mr-1.5 text-lg font-semibold text-white/70">
                ج.م
              </span>
            </p>
            <p className="mt-1 text-xs text-white/60">
              {stats.todayCount > 0
                ? `${stats.todayCount} بلاغ اليوم`
                : "لا بلاغات اليوم حتى الآن"}
            </p>
          </div>
        </div>
      </section>

      {/* ── KPIs ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi
          icon={ClipboardList}
          label="عدد البلاغات"
          value={stats.count}
          spark={stats.daily}
          delay={80}
        />
        <Kpi icon={Boxes} label="إجمالي الكمية" value={stats.qty} delay={140} />
        <Kpi
          icon={Wallet}
          label="القيمة بسعر الشراء"
          value={stats.value}
          suffix="ج"
          hint={
            stats.unvalued ? `بدون ${stats.unvalued} بلاغ بالشريط` : undefined
          }
          delay={200}
        />
        <Kpi
          icon={Building2}
          label="الفروع"
          value={stats.branches}
          delay={260}
        />
      </div>

      {/* ── insights ──────────────────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Leaderboard
          icon={Trophy}
          title="أعلى الفروع قيمة"
          items={stats.topBranches}
          delay={320}
        />
        <Leaderboard
          icon={UserRound}
          title="حسب المسؤول عن المورد"
          items={stats.topResp}
          delay={380}
        />
        <div
          className="tw-fade-up rounded-3xl border border-border/60 bg-card p-5 shadow-sm"
          style={{ animationDelay: "440ms" }}
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Images className="h-4 w-4 text-wine-600 dark:text-wine-400" />
              <h3 className="text-sm font-semibold">أحدث الصور</h3>
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              {money.format(stats.photos)} صورة
            </span>
          </div>
          {recentPhotos.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              لا توجد صور
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {recentPhotos.map(({ row, src }) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => openViewer(row)}
                  className="group relative aspect-square overflow-hidden rounded-xl bg-muted cursor-pointer"
                  aria-label={row.itemName}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 transition group-hover:opacity-100" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── toolbar ───────────────────────────────────────────────────── */}
      <div
        className="tw-fade-up sticky top-2 z-20 rounded-3xl border border-border/60 bg-card/80 p-3 shadow-lg shadow-black/5 backdrop-blur-xl"
        style={{ animationDelay: "500ms" }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-60 flex-1">
            <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالكود أو اسم الصنف أو الملاحظة…"
              className="h-10 w-full rounded-2xl border border-input bg-background pr-10 pl-3 text-sm outline-none transition focus-visible:border-wine-500/50 focus-visible:ring-4 focus-visible:ring-wine-500/10"
            />
          </div>
          <FilterSelect
            value={branch}
            onChange={setBranch}
            placeholder="كل الفروع"
            options={branches}
          />
          <FilterSelect
            value={responsible}
            onChange={setResponsible}
            placeholder="كل المسؤولين"
            options={responsibles}
          />
          <div className="flex h-10 items-center gap-1.5 rounded-2xl border border-input bg-background px-3 text-xs text-muted-foreground">
            <CalendarDays className="h-4 w-4" />
            <span>من</span>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="bg-transparent text-sm text-foreground outline-none"
            />
            <span>إلى</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="bg-transparent text-sm text-foreground outline-none"
            />
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="h-10 rounded-2xl px-3 text-sm font-medium text-wine-600 transition hover:bg-wine-500/10 dark:text-wine-400 cursor-pointer"
            >
              مسح الفلاتر
            </button>
          )}
          <div
            className="mr-auto flex rounded-2xl bg-muted p-1"
            role="radiogroup"
            aria-label="طريقة العرض"
          >
            {(
              [
                ["table", Rows3, "جدول"],
                ["cards", LayoutGrid, "بطاقات"],
              ] as const
            ).map(([v, Icon, label]) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={view === v}
                onClick={() => chooseView(v)}
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-xl px-3 text-xs font-medium transition cursor-pointer",
                  view === v
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── status tabs ───────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="الحالة">
          {(
            [
              ["all", "الكل", ClipboardList, "bg-foreground text-background"],
              ["pending", "قيد المراجعة", Clock3, "bg-amber-500 text-amber-950"],
              ["approved", "مقبول", Check, "bg-emerald-600 text-white"],
              ["declined", "مرفوض", X, "bg-wine-600 text-white"],
            ] as const
          ).map(([key, label, Icon, active]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={statusFilter === key}
              onClick={() => setStatusFilter(key)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-2xl px-3.5 text-sm font-medium transition cursor-pointer",
                statusFilter === key
                  ? cn(active, "shadow-md")
                  : "bg-card text-muted-foreground ring-1 ring-border/70 hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
              <span
                className={cn(
                  "min-w-6 rounded-full px-1.5 text-xs tabular-nums",
                  statusFilter === key ? "bg-black/15" : "bg-muted",
                )}
              >
                {statusCounts[key]}
              </span>
            </button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">
          {money.format(filtered.length)} من {money.format(rows.length)} بلاغ
          {capped && ` · يتم عرض آخر ${money.format(rows.length)} بلاغ فقط`}
        </span>
      </div>

      {decisionError && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-wine-500/30 bg-wine-500/5 px-4 py-3 text-sm text-wine-700 dark:text-wine-400">
          <span>تعذر حفظ القرار — {decisionError}</span>
          <button
            type="button"
            onClick={() => setDecisionError(null)}
            aria-label="إغلاق"
            className="cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {declining && (
        <DeclineDialog
          row={declining}
          onCancel={() => setDeclining(null)}
          onConfirm={(note) => {
            const row = declining;
            setDeclining(null);
            decide(row, "declined", note);
          }}
        />
      )}

      {/* ── results ───────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed p-16 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-wine-500/10 text-wine-600 dark:text-wine-400">
            <ClipboardList className="h-7 w-7" />
          </span>
          <p className="font-medium">
            {rows.length ? "لا توجد نتائج لهذه الفلاتر" : "لا توجد بلاغات بعد"}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm text-wine-600 hover:underline dark:text-wine-400 cursor-pointer"
            >
              مسح الفلاتر
            </button>
          )}
        </div>
      ) : view === "cards" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((r, i) => {
            const v = rowValue(r);
            return (
              <article
                key={r.id}
                className="tw-fade-up group overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-wine-900/10"
                style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
              >
                <button
                  type="button"
                  onClick={() => openViewer(r)}
                  disabled={!r.photos.length}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-muted cursor-pointer disabled:cursor-default"
                >
                  {r.photos.length ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={r.photos[0]}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <span className="grid h-full place-items-center text-muted-foreground">
                      <ImageOff className="h-6 w-6" />
                    </span>
                  )}
                  <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-wine-700 shadow-sm backdrop-blur">
                    {r.branchName}
                  </span>
                  <span className="absolute top-3 left-3 flex items-center gap-1.5">
                    {r.photos.length > 1 && (
                      <span className="flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-[11px] font-medium text-white backdrop-blur">
                        <Images className="h-3 w-3" />
                        {r.photos.length}
                      </span>
                    )}
                  </span>
                  {r.status !== "pending" && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-white/90 shadow-sm backdrop-blur">
                      <StatusBadge status={r.status} />
                    </span>
                  )}
                  <span className="absolute bottom-3 left-3 rounded-xl bg-wine-600 px-2.5 py-1 text-sm font-bold text-white shadow-lg tabular-nums">
                    {r.qty}{" "}
                    <span className="text-xs font-medium text-white/80">
                      {r.unit}
                    </span>
                  </span>
                </button>
                <div className="space-y-3 p-4">
                  <div>
                    <p
                      dir="auto"
                      className="line-clamp-2 min-h-10 text-sm font-semibold leading-5"
                    >
                      {r.itemName}
                    </p>
                    <p
                      dir="ltr"
                      className="mt-1 text-right font-mono text-xs text-muted-foreground"
                    >
                      {r.code}
                    </p>
                  </div>
                  {r.note && (
                    <p className="line-clamp-2 rounded-xl bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                      {r.note}
                    </p>
                  )}
                  <div className="flex items-end justify-between border-t pt-3">
                    <div className="text-xs text-muted-foreground">
                      <p>{r.responsible || "—"}</p>
                      <p dir="ltr" className="text-right tabular-nums">
                        {dateFmt.format(new Date(r.createdAt))} ·{" "}
                        {timeFmt.format(new Date(r.createdAt))}
                      </p>
                    </div>
                    <p className="text-lg font-bold tabular-nums text-wine-700 dark:text-wine-400">
                      {v === null ? "—" : `${money.format(v)} ج`}
                    </p>
                  </div>
                  <div className="border-t pt-3">{decisionFor(r)}</div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="tw-fade-up overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-xs text-muted-foreground backdrop-blur">
                <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-right [&>th]:font-medium [&>th]:whitespace-nowrap">
                  <th>الصنف</th>
                  <th>الفرع</th>
                  <th>الكمية</th>
                  <th>سعر الشراء</th>
                  <th>سعر البيع</th>
                  <th>القيمة</th>
                  <th>المسؤول</th>
                  <th>ملاحظة</th>
                  <th>التاريخ</th>
                  <th>القرار</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filtered.map((r) => {
                  const v = rowValue(r);
                  return (
                    <tr
                      key={r.id}
                      className="group relative align-middle transition-colors hover:bg-wine-500/[0.04] [&>td]:px-4 [&>td]:py-3"
                    >
                      <td className="min-w-72">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => openViewer(r)}
                            disabled={!r.photos.length}
                            className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border bg-muted shadow-sm cursor-pointer disabled:cursor-default"
                            aria-label="عرض الصور"
                          >
                            {r.photos.length ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={r.photos[0]}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                              />
                            ) : (
                              <span className="grid h-full place-items-center text-muted-foreground">
                                <ImageOff className="h-4 w-4" />
                              </span>
                            )}
                            {r.photos.length > 1 && (
                              <span className="absolute bottom-1 left-1 rounded-md bg-black/60 px-1 text-[10px] font-semibold text-white tabular-nums">
                                +{r.photos.length - 1}
                              </span>
                            )}
                          </button>
                          <div className="min-w-0">
                            <p
                              dir="auto"
                              className="line-clamp-2 font-medium leading-5"
                            >
                              {r.itemName}
                            </p>
                            <p
                              dir="ltr"
                              className="text-right font-mono text-xs text-muted-foreground"
                            >
                              {r.code}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="whitespace-nowrap rounded-full bg-wine-500/10 px-2.5 py-1 text-xs font-semibold text-wine-700 dark:text-wine-400">
                          {r.branchName}
                        </span>
                      </td>
                      <td className="whitespace-nowrap tabular-nums">
                        <span className="text-base font-bold">{r.qty}</span>{" "}
                        <span className="text-xs text-muted-foreground">
                          {r.unit}
                        </span>
                      </td>
                      <td className="tabular-nums">
                        {price.format(r.buyPrice)}
                      </td>
                      <td className="tabular-nums text-muted-foreground">
                        {price.format(r.sellPrice)}
                      </td>
                      <td className="whitespace-nowrap font-bold tabular-nums text-wine-700 dark:text-wine-400">
                        {v === null ? (
                          <span className="font-normal text-muted-foreground">
                            —
                          </span>
                        ) : (
                          `${money.format(v)} ج`
                        )}
                      </td>
                      <td className="whitespace-nowrap">
                        {r.responsible || "—"}
                      </td>
                      <td className="max-w-56 text-xs text-muted-foreground">
                        <span className="line-clamp-2">{r.note || "—"}</span>
                      </td>
                      <td
                        dir="ltr"
                        className="whitespace-nowrap text-right text-xs tabular-nums"
                      >
                        <p>{dateFmt.format(new Date(r.createdAt))}</p>
                        <p className="text-muted-foreground">
                          {timeFmt.format(new Date(r.createdAt))}
                        </p>
                      </td>
                      <td className="min-w-44">{decisionFor(r)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── photo viewer ──────────────────────────────────────────────── */}
      {viewer && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setViewer(null)}
          className="fixed inset-0 z-50 flex flex-col bg-black/90 backdrop-blur-md"
          style={{ animation: "tw-zoom-in 0.2s ease-out both" }}
        >
          <div
            className="flex items-center justify-between gap-4 p-4 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p dir="auto" className="truncate font-semibold">
                {viewer.row.itemName}
              </p>
              <p className="text-xs text-white/60">
                {viewer.row.branchName} · {viewer.row.qty} {viewer.row.unit} ·{" "}
                <span dir="ltr">{viewer.row.code}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              {decisionFor(viewer.row, true)}
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs tabular-nums">
                {viewer.index + 1} / {viewer.photos.length}
              </span>
              <button
                type="button"
                onClick={() => setViewer(null)}
                aria-label="إغلاق"
                className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div
            className="relative flex flex-1 items-center justify-center px-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={viewer.index}
              src={viewer.photos[viewer.index]}
              alt={viewer.row.itemName}
              className="max-h-[72vh] max-w-full rounded-2xl object-contain shadow-2xl"
              style={{ animation: "tw-zoom-in 0.25s ease-out both" }}
            />
            {viewer.photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="السابقة"
                  className="absolute right-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-wine-600 cursor-pointer"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="التالية"
                  className="absolute left-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-wine-600 cursor-pointer"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {viewer.photos.length > 1 && (
            <div
              className="flex justify-center gap-2 overflow-x-auto p-4"
              onClick={(e) => e.stopPropagation()}
            >
              {viewer.photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setViewer({ ...viewer, index: i })}
                  className={cn(
                    "h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 transition cursor-pointer",
                    i === viewer.index
                      ? "ring-wine-400 opacity-100"
                      : "ring-transparent opacity-50 hover:opacity-90",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "h-10 rounded-2xl border bg-background px-3 text-sm outline-none transition focus-visible:ring-4 focus-visible:ring-wine-500/10 cursor-pointer",
        value
          ? "border-wine-500/40 bg-wine-500/5 font-medium text-wine-700 dark:text-wine-400"
          : "border-input",
      )}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}
