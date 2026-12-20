"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Boxes,
  Check,
  Clock3,
  CloudUpload,
  Cpu,
  FileDown,
  FileSpreadsheet,
  Landmark,
  Lock,
  PackageX,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Upload,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn } from "@/lib/utils";

export type HomeStats = {
  pending: number; // توالف waiting for a decision
  today: number; // توالف reported today
  items: number; // items in the master list
} | null;

type Tool = {
  href: string;
  title: string;
  en: string;
  desc: string;
  inputs: string[];
  output: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string; // icon tile + glow
  glow: string; // spotlight rgb
  big?: boolean;
  ownerOnly?: boolean;
};

const TOOLS: Tool[] = [
  {
    href: "/tasfya",
    title: "التسوية",
    en: "تسوية الطلبيات",
    desc: "قارن الطلبية بما وصل فعلاً، واعرف فوراً ما لم يصل وما وصل وما زاد. تضم ثلاثة أوضاع: الأدوية، ومستحضرات التجميل، وتصفية التصفية، كما تحدّد النواقص وتتيح لك إضافة ملاحظة على كل صنف.",
    inputs: ["ملف الطلبية", "ملف الأرصدة", "ملف مستحضرات التجميل"],
    output: "ملف Excel للتسوية",
    icon: FileSpreadsheet,
    gradient: "from-indigo-500 to-violet-600",
    glow: "99,102,241",
    big: true,
  },
  {
    href: "/tawalef",
    title: "توالف",
    en: "الأصناف التالفة",
    desc: "يصوّر الفرع الصنف التالف ويسجّله، وتطّلع أنت على الصور والقيمة ثم تقبل أو ترفض، ويصل الرد إلى الفرع فوراً.",
    inputs: ["صور من الفرع", "الكود والكمية"],
    output: "قبول / رفض",
    icon: PackageX,
    gradient: "from-rose-500 to-red-700",
    glow: "225,29,72",
    big: true,
    ownerOnly: true,
  },
  {
    href: "/zaghlol",
    title: "زغلول",
    en: "المخزون المتاح",
    desc: "الأصناف المتاحة في المخزن مع بياناتها من AppSheet في جدول واحد، ويمكنك تصديرها إلى Excel بنقرة واحدة.",
    inputs: ["جدول المخزن", "ملف CSV"],
    output: "ملف Excel",
    icon: Boxes,
    gradient: "from-amber-400 to-orange-600",
    glow: "245,158,11",
  },
  {
    href: "/hayaa",
    title: "الهيئة",
    en: "تقارير الهيئة",
    desc: "حوّل بطاقات حركة الصنف (PDF) إلى تقارير Excel جاهزة للهيئة، واختر التشغيلات، وحدّد سقفاً للكمية، ثم نزّل الكل دفعة واحدة.",
    inputs: ["بطاقات PDF"],
    output: "تقارير Excel",
    icon: Landmark,
    gradient: "from-sky-500 to-blue-700",
    glow: "14,165,233",
  },
  {
    href: "/winter",
    title: "أصناف الشتاء",
    en: "المبيعات الموسمية",
    desc: "الأصناف الشتوية الأكثر مبيعاً ونسبة التغيّر من أكتوبر إلى ديسمبر، مع جمع تشغيلات الصنف الواحد في سطر واحد.",
    inputs: ["بيانات المبيعات"],
    output: "أعلى 50 صنفاً",
    icon: Snowflake,
    gradient: "from-cyan-400 to-sky-600",
    glow: "34,211,238",
  },
  {
    href: "/upload",
    title: "سجل الحركة",
    en: "ملف لكل صنف",
    desc: "ارفع سجل الحركة واختر الأكواد والتشغيلات، لتحصل على ملف Excel مستقل لكل صنف باسمه.",
    inputs: ["سجل الحركة", "الأرصدة"],
    output: "ملف لكل صنف",
    icon: Upload,
    gradient: "from-fuchsia-500 to-purple-700",
    glow: "192,38,211",
  },
];

const WORDS = ["التسوية", "تقارير الهيئة", "أصناف الشتاء"];
const OWNER_WORDS = ["التسوية", "التوالف", "تقارير الهيئة", "أصناف الشتاء"];

const STEPS = [
  {
    icon: CloudUpload,
    title: "ارفع ملفاتك",
    desc: "اسحب ملفات HTML أو Excel أو PDF إلى الأداة.",
  },
  {
    icon: Cpu,
    title: "تحليل في ثوانٍ",
    desc: "تتم مطابقة الأكواد والتشغيلات والكميات والأسعار تلقائياً.",
  },
  {
    icon: FileDown,
    title: "النتيجة جاهزة",
    desc: "جدول يمكنك تصفيته وتصديره إلى Excel بنقرة واحدة.",
  },
];

// Fades children up once they scroll into view.
function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      data-shown={shown}
      className={cn("hm-reveal", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function useCountUp(target: number, ms = 1200) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setV(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

function Counter({ value }: { value: number }) {
  return <>{new Intl.NumberFormat("en-US").format(useCountUp(value))}</>;
}

// Cycles through WORDS with a blur-in.
function RotatingWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2200);
    return () => clearInterval(t);
  }, [words.length]);
  return (
    <span className="relative inline-block">
      <span
        key={i}
        className="inline-block bg-gradient-to-l from-cyan-300 via-violet-300 to-emerald-300 bg-clip-text text-transparent"
        style={{
          animation: "hm-word-in 0.6s cubic-bezier(0.22,1,0.36,1) both",
          backgroundSize: "200% 200%",
        }}
      >
        {words[i % words.length]}
      </span>
    </span>
  );
}

// The logo with the tools orbiting around it.
function Orbit({ tools }: { tools: Tool[] }) {
  const ring = tools.slice(0, 6);
  return (
    <div className="hm-motion relative mx-auto aspect-square w-full max-w-[26rem]">
      {/* rings */}
      <div className="absolute inset-0 rounded-full border border-white/10" />
      <div className="absolute inset-[16%] rounded-full border border-dashed border-white/15" />
      <div className="absolute inset-[32%] rounded-full bg-gradient-to-br from-violet-500/30 to-cyan-400/20 blur-2xl" />
      {/* sweeping light */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, rgba(167,139,250,0.35) 40deg, transparent 90deg)",
          animation: "hm-spin 6s linear infinite",
          maskImage: "radial-gradient(circle, transparent 55%, black 56%, black 70%, transparent 71%)",
        }}
      />
      {/* center */}
      <div className="absolute inset-[34%] grid place-items-center rounded-full bg-white/10 ring-1 ring-white/20 backdrop-blur-xl">
        <div className="text-center">
          <BrandLogo />
          <p className="mt-1 text-[11px] text-white/50">أدوات الصيدلية</p>
        </div>
      </div>
      {/* orbiting tools */}
      <div className="absolute inset-0" style={{ animation: "hm-spin 40s linear infinite" }}>
        {ring.map((t, i) => {
          const angle = (i / ring.length) * 2 * Math.PI;
          // Rounded: Node and the browser differ in the last digits of sin/cos,
          // which breaks hydration of the style attribute.
          const x = (50 + 42 * Math.cos(angle)).toFixed(3);
          const y = (50 + 42 * Math.sin(angle)).toFixed(3);
          return (
            <div
              key={t.href}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <div style={{ animation: "hm-spin-rev 40s linear infinite" }}>
                <Link
                  href={t.href}
                  className={cn(
                    "group flex flex-col items-center gap-1.5",
                  )}
                  aria-label={t.title}
                >
                  <span
                    className={cn(
                      "grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg ring-1 ring-white/30 transition duration-300 group-hover:scale-110",
                      t.gradient,
                    )}
                    style={{ boxShadow: `0 10px 30px -8px rgba(${t.glow},0.7)` }}
                  >
                    <t.icon className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-black/30 px-2 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur">
                    {t.title}
                  </span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// A small animated "settlement" preview: rows get scanned and tagged.
function LivePreview() {
  const rows = [
    { name: "PANADOL EXTRA 24 TAB ت.ج", n: -6, tag: "لم يصل", c: "bg-rose-500/15 text-rose-300" },
    { name: "ASTINOSILK SHAMPOO 250 ML", n: 0, tag: "وصل", c: "bg-emerald-500/15 text-emerald-300" },
    { name: "VITAMIN C 1000 MG #B#", n: -2, tag: "ناقص", c: "bg-red-500/20 text-red-300" },
    { name: "XENETIX 350 MG VIAL ت.ج2", n: 3, tag: "زيادة", c: "bg-sky-500/15 text-sky-300" },
  ];
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActive((a) => (a + 1) % (rows.length + 2)), 900);
    return () => clearInterval(t);
  }, [rows.length]);
  return (
    <div className="hm-motion relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <span className="text-[11px] text-white/50">التسوية · معاينة</span>
      </div>
      <div className="relative space-y-1.5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-violet-400/20 to-transparent"
          style={{ animation: "hm-scan 3.6s linear infinite" }}
        />
        {rows.map((r, i) => (
          <div
            key={r.name}
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs transition-all duration-500",
              i < active ? "bg-white/[0.06]" : "bg-white/[0.02]",
            )}
          >
            <span dir="ltr" className="truncate font-mono text-white/80">
              {r.name}
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <span dir="ltr" className="font-mono tabular-nums text-white/60">
                {r.n > 0 ? `+${r.n}` : r.n}
              </span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-semibold transition-all duration-500",
                  r.c,
                  i < active ? "scale-100 opacity-100" : "scale-75 opacity-0",
                )}
              >
                {r.tag}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ToolCard({ tool, locked }: { tool: Tool; locked: boolean }) {
  const ref = useRef<HTMLAnchorElement | null>(null);
  return (
    <Link
      ref={ref}
      href={tool.href}
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-card/80 p-6 shadow-sm backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:shadow-2xl",
        tool.big && "md:p-8",
      )}
      style={{ "--glow": tool.glow } as React.CSSProperties}
    >
      {/* cursor spotlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at var(--mx,50%) var(--my,50%), rgba(var(--glow),0.14), transparent 45%)",
        }}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-20 -left-20 h-48 w-48 rounded-full bg-gradient-to-br opacity-20 blur-3xl transition duration-500 group-hover:opacity-40",
          tool.gradient,
        )}
      />
      <div className="relative flex items-start justify-between gap-3">
        <span
          className={cn(
            "grid place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg transition duration-500 group-hover:rotate-[-6deg] group-hover:scale-110",
            tool.gradient,
            tool.big ? "h-16 w-16" : "h-12 w-12",
          )}
          style={{ boxShadow: `0 12px 30px -10px rgba(${tool.glow},0.8)` }}
        >
          <tool.icon className={tool.big ? "h-8 w-8" : "h-6 w-6"} />
        </span>
        <span className="flex items-center gap-1.5">
          {locked && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-[10px] font-medium text-muted-foreground">
              <Lock className="h-3 w-3" />
              لك وحدك
            </span>
          )}
          <span className="text-[11px] font-medium text-muted-foreground">
            {tool.en}
          </span>
        </span>
      </div>
      <h3 className={cn("relative mt-5 font-bold tracking-tight", tool.big ? "text-3xl" : "text-xl")}>
        {tool.title}
      </h3>
      <p className={cn("relative mt-2 leading-7 text-muted-foreground", tool.big ? "text-base" : "text-sm")}>
        {tool.desc}
      </p>
      <div className="relative mt-auto pt-6">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {tool.inputs.map((inp) => (
            <span key={inp} className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
              {inp}
            </span>
          ))}
          <ArrowLeft className="h-3.5 w-3.5 text-muted-foreground" />
          <span
            className="rounded-full px-2.5 py-1 font-semibold"
            style={{ background: `rgba(${tool.glow},0.12)`, color: `rgb(${tool.glow})` }}
          >
            {tool.output}
          </span>
        </div>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">
          افتح الأداة
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1.5" />
        </span>
      </div>
    </Link>
  );
}

export default function HomeClient({
  owner,
  stats,
}: {
  owner: boolean;
  stats: HomeStats;
}) {
  const tools = TOOLS.filter((t) => owner || !t.ownerOnly);

  return (
    <div dir="rtl" className="hm-motion relative isolate space-y-24 pb-24">
      {/* page background: soft violet / cyan wash + faint dot grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-violet-50/70 via-background to-cyan-50/50 dark:from-violet-950/30 dark:via-background dark:to-cyan-950/20" />
        <div className="absolute top-[38rem] -right-40 h-[32rem] w-[32rem] rounded-full bg-violet-300/25 blur-3xl dark:bg-violet-700/15" />
        <div className="absolute top-[85rem] -left-40 h-[30rem] w-[30rem] rounded-full bg-cyan-300/25 blur-3xl dark:bg-cyan-700/10" />
        <div className="absolute bottom-40 right-1/4 h-[26rem] w-[26rem] rounded-full bg-rose-300/20 blur-3xl dark:bg-rose-800/10" />
        <div
          className="absolute inset-0 opacity-[0.35] dark:opacity-[0.15]"
          style={{
            backgroundImage: "radial-gradient(rgb(139 92 246 / 0.25) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
            maskImage: "linear-gradient(to bottom, transparent 30rem, black 45rem, black 80%, transparent)",
          }}
        />
      </div>
      {/* ═══ hero ═══════════════════════════════════════════════════════ */}
      <section className="relative isolate overflow-hidden rounded-b-[3rem] bg-[#0b0a1a] text-white shadow-2xl shadow-violet-950/20">
        {/* aurora */}
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div
            className="absolute -top-40 -right-40 h-[38rem] w-[38rem] rounded-full bg-violet-600/30 blur-3xl"
            style={{ animation: "tw-aurora 16s ease-in-out infinite" }}
          />
          <div
            className="absolute -bottom-52 -left-32 h-[34rem] w-[34rem] rounded-full bg-cyan-500/25 blur-3xl"
            style={{ animation: "tw-aurora 20s ease-in-out infinite reverse" }}
          />
          <div
            className="absolute top-1/3 left-1/3 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl"
            style={{ animation: "tw-aurora 24s ease-in-out infinite" }}
          />
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage: "radial-gradient(ellipse at 50% 40%, black 20%, transparent 70%)",
            }}
          />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div className="space-y-7">
            <div
              className="tw-fade-up inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium ring-1 ring-white/20 backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              جميع أدوات الصيدلية في مكان واحد
            </div>
            <h1
              className="tw-fade-up text-5xl font-black leading-[1.15] tracking-tight sm:text-6xl"
              style={{ animationDelay: "80ms" }}
            >
              عمل أيام…
              <br />
              <span className="text-white/90">يُنجَز في دقائق: </span>
              <RotatingWord words={owner ? OWNER_WORDS : WORDS} />
            </h1>
            <p
              className="tw-fade-up max-w-xl text-lg leading-8 text-white/70"
              style={{ animationDelay: "160ms" }}
            >
              ارفع ملف الطلبية أو الأرصدة أو بطاقة الصنف، ودع النظام يطابق الأكواد
              والتشغيلات والكميات
              {owner ? "، وتابع توالف الفروع بالصور واتخذ قرارك بنقرة واحدة." : " خلال ثوانٍ."}
            </p>
            <div
              className="tw-fade-up flex flex-wrap gap-3"
              style={{ animationDelay: "240ms" }}
            >
              <Link
                href="/tasfya"
                className="group relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-2xl px-6 font-semibold text-white shadow-xl shadow-violet-600/30"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-l from-violet-600 via-indigo-500 to-cyan-500"
                  style={{ backgroundSize: "200% 200%", animation: "hm-gradient 5s ease infinite" }}
                />
                <span className="relative">ابدأ التسوية</span>
                <ArrowLeft className="relative h-4 w-4 transition-transform group-hover:-translate-x-1" />
              </Link>
              {owner && (
                <Link
                  href="/tawalef"
                  className="inline-flex h-12 items-center gap-2 rounded-2xl bg-white/10 px-6 font-semibold ring-1 ring-white/20 backdrop-blur transition hover:bg-white/15"
                >
                  <PackageX className="h-4 w-4" />
                  التوالف
                  {stats && stats.pending > 0 && (
                    <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-amber-950 tabular-nums">
                      {stats.pending}
                    </span>
                  )}
                </Link>
              )}
            </div>

            {/* live numbers (owner only — they come from the توالف DB) */}
            {owner && (
            <div
              className="tw-fade-up grid max-w-xl grid-cols-3 gap-3 pt-2"
              style={{ animationDelay: "320ms" }}
            >
              {[
                { label: "أداة", value: tools.length, icon: Sparkles },
                {
                  label: "توالف بانتظار قرارك",
                  value: stats?.pending ?? 0,
                  icon: Clock3,
                },
                { label: "صنف مسجّل لدينا", value: stats?.items ?? 0, icon: Boxes },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl bg-white/[0.06] p-3 ring-1 ring-white/10 backdrop-blur"
                >
                  <s.icon className="h-4 w-4 text-white/50" />
                  <p className="mt-1.5 text-2xl font-black tabular-nums">
                    <Counter value={s.value} />
                  </p>
                  <p className="text-[11px] leading-4 text-white/55">{s.label}</p>
                </div>
              ))}
            </div>
            )}
          </div>

          <div className="tw-fade-up space-y-6" style={{ animationDelay: "200ms" }}>
            <Orbit tools={tools} />
            <div style={{ animation: "hm-float 6s ease-in-out infinite" }}>
              <LivePreview />
            </div>
          </div>
        </div>

      </section>

      {/* ═══ how it works ═══════════════════════════════════════════════ */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">كيف تعمل الأدوات؟</p>
          <h2 className="mt-2 text-4xl font-black tracking-tight">ثلاث خطوات فقط</h2>
          <p className="mt-3 text-muted-foreground">
            تعمل جميع الأدوات بالفكرة البسيطة نفسها: تُدخل ملفاتك، فتحصل على النتيجة.
          </p>
        </Reveal>
        <div className="relative mt-14 grid gap-6 md:grid-cols-3">
          {/* animated connector */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-10 right-[16%] left-[16%] hidden h-2 md:block"
            preserveAspectRatio="none"
            viewBox="0 0 100 2"
          >
            <line
              x1="0"
              y1="1"
              x2="100"
              y2="1"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="6 6"
              vectorEffect="non-scaling-stroke"
              className="text-violet-400/50"
              style={{ animation: "hm-dash 1s linear infinite" }}
            />
          </svg>
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 150} className="relative text-center">
              <div className="relative mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-violet-500 to-cyan-500 text-white shadow-xl shadow-violet-500/30">
                <s.icon className="h-9 w-9" />
                <span className="absolute -top-2 -left-2 grid h-7 w-7 place-items-center rounded-full bg-background text-sm font-black text-foreground ring-2 ring-violet-500/40">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted-foreground">{s.desc}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ tools bento ════════════════════════════════════════════════ */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">الأدوات</p>
            <h2 className="mt-2 text-4xl font-black tracking-tight">ماذا تحتاج اليوم؟</h2>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            توضّح كل بطاقة ما ترفعه وما تحصل عليه. انقر عليها لفتح الأداة مباشرة.
          </p>
        </Reveal>
        <div className="mt-10 grid auto-rows-fr gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tools.map((t, i) => (
            <Reveal
              key={t.href}
              delay={(i % 3) * 120}
              className={cn(i === 0 && "lg:col-span-2")}
            >
              <ToolCard tool={t} locked={!!t.ownerOnly} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ tawalef flow (owner only) ══════════════════════════════════ */}
      {owner && (
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-[#0b0a1a] p-8 text-white shadow-2xl shadow-rose-950/20 sm:p-12">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10"
              style={{
                background:
                  "radial-gradient(700px circle at 85% 20%, rgba(225,29,72,0.35), transparent 55%), radial-gradient(500px circle at 10% 90%, rgba(139,92,246,0.3), transparent 55%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute -top-24 -left-24 -z-10 h-80 w-80 rounded-full bg-rose-500/20 blur-3xl"
              style={{ animation: "tw-aurora 14s ease-in-out infinite" }}
            />
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div className="space-y-4">
                <p className="text-sm font-semibold text-rose-300">رحلة بلاغ التوالف</p>
                <h2 className="text-4xl font-black tracking-tight">من كاميرا الفرع… إلى قرارك… ثم يعود الرد إلى الفرع</h2>
                <p className="leading-7 text-white/70">
                  يصوّر الفرع الصنف ويكتب الكود، فيظهر الاسم تلقائياً من قاعدة الأصناف.
                  وتطّلع أنت على الصورة والقيمة بسعر الشراء والمسؤول عن المورد، ثم تقبل أو ترفض مع ذكر السبب.
                </p>
                {stats && (
                  <div className="flex flex-wrap gap-3 pt-2">
                    <span className="rounded-2xl bg-white/10 px-4 py-2 text-sm ring-1 ring-white/15">
                      اليوم: <b className="tabular-nums">{stats.today}</b> بلاغ
                    </span>
                    <span className="rounded-2xl bg-amber-400/20 px-4 py-2 text-sm text-amber-100 ring-1 ring-amber-300/30">
                      بانتظار قرارك: <b className="tabular-nums">{stats.pending}</b>
                    </span>
                  </div>
                )}
                <Link
                  href="/tawalef"
                  className="mt-2 inline-flex h-11 items-center gap-2 rounded-2xl bg-white px-5 font-semibold text-rose-700 transition hover:bg-rose-50"
                >
                  افتح التوالف
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
              <ol className="relative space-y-4">
                {[
                  { icon: CloudUpload, t: "يرفع الفرع الصور", d: "الكود + الوحدة + العدد + ملاحظة", c: "from-white/20 to-white/5" },
                  { icon: Cpu, t: "يظهر الاسم والسعر تلقائياً", d: "من قاعدة تضم 40 ألف صنف", c: "from-white/20 to-white/5" },
                  { icon: ShieldCheck, t: "القرار لك", d: "قبول ✓ أو رفض ✕ مع ذكر السبب", c: "from-white/20 to-white/5" },
                  { icon: Check, t: "يصل الرد إلى الفرع", d: "في «بلاغاتي» خلال دقيقة", c: "from-emerald-400/30 to-emerald-400/5" },
                ].map((s, i) => (
                  <Reveal key={s.t} delay={i * 140}>
                    <li
                      className={cn(
                        "flex items-center gap-4 rounded-2xl bg-gradient-to-l p-4 ring-1 ring-white/15 backdrop-blur",
                        s.c,
                      )}
                    >
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15">
                        <s.icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-semibold">{s.t}</p>
                        <p className="text-sm text-white/65">{s.d}</p>
                      </div>
                      <span className="mr-auto text-3xl font-black text-white/15 tabular-nums">
                        0{i + 1}
                      </span>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </div>
          </div>
        </Reveal>
      </section>
      )}

      {/* ═══ closing CTA ════════════════════════════════════════════════ */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-[#0b0a1a] px-6 py-16 text-center text-white">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 opacity-70"
              style={{
                background:
                  "radial-gradient(600px circle at 20% 30%, rgba(139,92,246,0.45), transparent 50%), radial-gradient(500px circle at 80% 70%, rgba(34,211,238,0.3), transparent 50%)",
              }}
            />
            <div className="mx-auto mb-6 w-fit scale-150">
              <BrandLogo />
            </div>
            <h2 className="text-4xl font-black tracking-tight sm:text-5xl">هل أنت مستعد للبدء؟</h2>
            <p className="mx-auto mt-3 max-w-lg text-white/70">
              اختر أداة من الشريط العلوي أو ابدأ بالتسوية، وتُحلَّل ملفاتك على جهازك.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {tools.slice(0, 4).map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  className="inline-flex h-11 items-center gap-2 rounded-2xl bg-white/10 px-5 text-sm font-semibold ring-1 ring-white/15 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15"
                >
                  <t.icon className="h-4 w-4" />
                  {t.title}
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
        <p className="mt-10 text-center text-xs text-muted-foreground">
          صُنع بحب بواسطة <span className="font-semibold">WaSfY</span> ·{" "}
          <span dir="ltr">{new Date().getFullYear()}</span>
        </p>
      </section>

    </div>
  );
}
