import { ArrowUpRight, Check, Code2, Copy, Maximize2, Moon, RotateCcw, Search, Star, Sun, Type, X } from "lucide-react";
import { Component, type ReactNode, Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BklitLogo } from "/home/claude/src/bklit-ui/apps/web/components/icons/bklit";
import { CHART_TYPES, CHARTS } from "./bklit";
import KokonutLogo from "./Logo";
import { ITEMS, LOAD } from "./manifest";

/* ---------- one list for every element, whatever its source ---------- */
type Frame = { w: number; h: number; mode: "cover" | "contain" } | null;
interface El {
  id: string; source: "kokonut" | "bklit"; cat: string; chart?: string;
  title: string; desc: string; href: string; copy: string; code?: string;
  frame: Frame; render: () => ReactNode;
}

const KK_LAZY = Object.fromEntries(Object.entries(LOAD).map(([k, f]) => [k, lazy(f)]));
const CHART_FRAMES: Record<string, { w: number; h: number }> = { cartesian: { w: 720, h: 420 }, compact: { w: 520, h: 440 }, wide: { w: 860, h: 440 } };

const ELEMENTS: El[] = [
  ...ITEMS.map((i): El => {
    const D = KK_LAZY[i.slug];
    return {
      id: i.slug, source: "kokonut", cat: i.cat, title: i.title, desc: i.desc,
      href: `https://kokonutui.com/docs/${i.cat}/${i.slug}`, copy: `npx shadcn@latest add @kokonutui/${i.slug}`,
      frame: i.full ? { w: 960, h: 600, mode: "cover" } : null, render: () => <D />,
    };
  }),
  ...CHARTS.map((c): El => ({
    id: `bklit-${c.slug}`, source: "bklit", cat: "charts", chart: c.chart, title: c.title, desc: c.desc,
    href: `https://bklit.com/charts/${c.chart}`, copy: c.code, code: c.code,
    frame: { ...(CHART_FRAMES[c.layout] ?? CHART_FRAMES.cartesian), mode: "contain" }, render: c.render,
  })),
];

// Plain catalogue (no render functions) for library.json and the command line.
(window as any).__library = ELEMENTS.map(({ render, frame, ...m }) => m);

const CATS: [string, string][] = [["ai", "AI"], ["cards", "Cards"], ["inputs", "Inputs"], ["buttons", "Buttons"], ["texts", "Text"], ["backgrounds", "Backgrounds"], ["navigation", "Navigation"], ["feedback", "Feedback"], ["media", "Media"], ["charts", "Charts"], ["fonts", "Fonts"]];

/* ---------- Fontshare picks ---------- */
interface Font { name: string; kind: string; min: number; max: number; slug: string }
const FONTS: Font[] = [
  { name: "Satoshi", kind: "Geometric sans", min: 300, max: 900, slug: "satoshi" },
  { name: "Switzer", kind: "Neo-grotesk sans", min: 100, max: 900, slug: "switzer" },
  { name: "Supreme", kind: "Grotesk sans", min: 100, max: 800, slug: "supreme" },
  { name: "Gambetta", kind: "Serif", min: 300, max: 700, slug: "gambetta" },
];
const fontStack = (f: Font) => `"${f.name}", ${f.kind === "Serif" ? "Georgia, serif" : "ui-sans-serif, system-ui, sans-serif"}`;
const CHART_TAGS: [string, string][] = CHART_TYPES.map(([k, l]) => [`chart:${k}`, l]);
const TAGS: [string, string][] = [["picks", "My picks"], ...CATS, ...CHART_TAGS];
const LABEL = Object.fromEntries(TAGS);
const kind = (t: string) => (t === "picks" ? "picks" : t.startsWith("chart:") ? "chart" : "cat");
const DEFAULT_PICKS = ["spending-ring", "ai-handoff", "amount-pad", "ai-schedule", "ai-send", "metric-card", "ai-tool-calls", "stay-picker", "boarding-pass", "ai-prompt", "ai-input-search", "ai-loading", "ai-text-loading", "ai-voice", "ai-tool-approval", "ai-checkout", "ai-connect", "ai-attachment", "ai-code-run"];

function loadPicks(): string[] {
  try { const v = localStorage.getItem("kk-picks"); if (v) return JSON.parse(v); } catch {}
  return DEFAULT_PICKS;
}

class Boundary extends Component<{ children: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  render() {
    if (this.state.err) return <p className="p-6 text-center text-neutral-500 text-sm">Couldn't run here. Open the original.</p>;
    return this.props.children;
  }
}

/** Renders an element at its natural (or fixed design) size, then scales it to the box. */
function Fit({ el, live, pad = 20 }: { el: El; live: boolean; pad?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const f = el.frame;
  useLayoutEffect(() => {
    const b = box.current, i = inner.current;
    if (!b || !i) return;
    const fit = () => {
      const W = b.clientWidth, H = b.clientHeight;
      if (f) return setScale(f.mode === "cover" ? Math.max(W / f.w, H / f.h) : Math.min((W - pad * 2) / f.w, (H - pad * 2) / f.h));
      const w = Math.max(i.offsetWidth, i.scrollWidth) || 1, h = Math.max(i.offsetHeight, i.scrollHeight) || 1;
      setScale(Math.min(1, (W - pad * 2) / w, (H - pad * 2) / h));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(b); ro.observe(i);
    return () => ro.disconnect();
  }, [f, pad, live]);
  return (
    <div className="absolute inset-0 overflow-hidden" ref={box}>
      {live ? (
        <div
          className={f ? (f.mode === "contain" ? "flex flex-col justify-center" : "relative") : "flex min-h-[380px] w-[520px] items-center justify-center"}
          ref={inner}
          style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%, -50%) scale(${scale})`, ...(f ? { width: f.w, height: f.h } : {}) }}
        >
          <Boundary>
            <Suspense fallback={<div className="mx-auto size-4 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-700" />}>
              {el.render()}
            </Suspense>
          </Boundary>
        </div>
      ) : null}
    </div>
  );
}

function IconBtn({ label, onClick, children, on }: { label: string; onClick: () => void; children: ReactNode; on?: boolean }) {
  return (
    <button aria-label={label} aria-pressed={on} className="grid size-8 shrink-0 place-items-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100" onClick={onClick} title={label} type="button">
      {children}
    </button>
  );
}

function useCopy() {
  const [done, setDone] = useState(false);
  const copy = async (text: string) => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1400); } catch {} };
  return [done, copy] as const;
}

function Card({ el, picked, onPick, onOpen }: { el: El; picked: boolean; onPick: () => void; onOpen: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [run, setRun] = useState(0);
  const [copied, copy] = useCopy();
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: "400px 0px" });
    io.observe(node);
    return () => io.disconnect();
  }, []);
  return (
    <article className="group overflow-hidden rounded-2xl border bg-[var(--card)]" id={el.id}>
      <div className="stage relative h-[280px] bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:14px_14px]" ref={ref} style={{ contain: "paint" }}>
        <Fit el={el} key={run} live={live} />
        <div className="absolute top-2 right-2 z-10 flex gap-1 rounded-full bg-[var(--card)]/90 p-0.5 opacity-0 shadow-sm backdrop-blur transition group-focus-within:opacity-100 group-hover:opacity-100">
          <IconBtn label="Replay" onClick={() => setRun((r) => r + 1)}><RotateCcw size={14} /></IconBtn>
          <IconBtn label="Expand" onClick={onOpen}><Maximize2 size={14} /></IconBtn>
        </div>
      </div>
      <div className="flex items-center gap-0.5 border-t py-1.5 pr-1.5 pl-4">
        <span className="mr-1.5 shrink-0 opacity-70" title={el.source === "kokonut" ? "Kokonut UI" : "Bklit UI"}>{el.source === "kokonut" ? <KokonutLogo size={14} /> : <BklitLogo size={10} theme={document.documentElement.classList.contains("dark") ? "dark" : "light"} />}</span>
        <h3 className="min-w-0 flex-1 truncate font-medium text-sm" title={el.desc}>{el.title}</h3>
        <IconBtn label={copied ? "Copied" : el.code ? "Copy code" : "Copy install command"} onClick={() => copy(el.copy)}>{copied ? <Check size={14} /> : <Copy size={14} />}</IconBtn>
        <a aria-label="Open original" className="grid size-8 shrink-0 place-items-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100" href={el.href} rel="noopener" target="_blank" title="Open original"><ArrowUpRight size={15} /></a>
        <IconBtn label={picked ? "Remove from My picks" : "Add to My picks"} on={picked} onClick={onPick}>
          <Star className={picked ? "fill-amber-400 text-amber-400" : ""} size={15} />
        </IconBtn>
      </div>
    </article>
  );
}

function TagSearch({ tags, setTags, q, setQ }: { tags: string[]; setTags: (t: string[]) => void; q: string; setQ: (s: string) => void }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const term = q.replace(/^#/, "").trim().toLowerCase();
  const sugg = TAGS.filter(([id, l]) => !tags.includes(id) && (term ? l.toLowerCase().includes(term) : kind(id) !== "chart"));
  useEffect(() => {
    const off = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, []);
  const add = (id: string) => { setTags(withTag(tags, id)); setQ(""); setHi(0); setOpen(false); };
  const tagMode = q.startsWith("#") || (term.length > 0 && sugg.length > 0);
  return (
    <div className="relative w-full" ref={wrap}>
      <label className="flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-full border bg-[var(--card)] px-4 py-1.5 focus-within:ring-2 focus-within:ring-neutral-300 dark:focus-within:ring-neutral-700">
        <Search className="shrink-0 text-neutral-400" size={16} />
        {tags.map((t) => (
          <span className="flex items-center gap-1 rounded-full bg-neutral-100 py-0.5 pr-1 pl-2.5 text-[13px] dark:bg-neutral-800" key={t}>
            {LABEL[t]}
            <button aria-label={`Remove ${LABEL[t]}`} className="grid size-5 place-items-center rounded-full text-neutral-500 hover:text-neutral-900 dark:hover:text-white" onClick={() => setTags(tags.filter((x) => x !== t))} type="button"><X size={12} /></button>
          </span>
        ))}
        <input
          aria-label="Search elements or add a tag"
          className="min-w-[8rem] flex-1 bg-transparent py-1 text-base outline-none placeholder:text-neutral-400"
          onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !q && tags.length) setTags(tags.slice(0, -1));
            else if (e.key === "ArrowDown" && open) { e.preventDefault(); setHi((h) => Math.min(h + 1, sugg.length - 1)); }
            else if (e.key === "ArrowUp" && open) { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
            else if (e.key === "Enter" && open && sugg[hi] && tagMode) { e.preventDefault(); add(sugg[hi][0]); }
            else if (e.key === "Escape") setOpen(false);
          }}
          placeholder={tags.length ? "Search within" : "Search, or pick a tag"}
          ref={input}
          value={q}
        />
      </label>
      {open && sugg.length > 0 && (!q || tagMode) ? (
        <div className="absolute top-full left-0 z-[80] mt-2 flex max-h-72 w-full flex-wrap gap-1.5 overflow-y-auto rounded-2xl border bg-[var(--card)] p-2.5 shadow-lg" role="listbox">
          {sugg.map(([id, l], i) => (
            <button aria-selected={i === hi} className={`rounded-full border px-3 py-1 text-[13px] ${i === hi && tagMode ? "border-neutral-900 dark:border-neutral-100" : ""}`} key={id} onClick={() => add(id)} onMouseDown={(e) => e.preventDefault()} role="option" type="button">
              {l}
            </button>
          ))}
          {!q ? <span className="self-center px-1 text-[12px] text-neutral-400">Type a chart name for chart types</span> : null}
        </div>
      ) : null}
    </div>
  );
}

/** Adds a tag: one category and one chart type at a time; a chart type implies Charts. */
function withTag(tags: string[], id: string): string[] {
  const k = kind(id);
  let next = tags.filter((t) => kind(t) !== k);
  if (k === "cat" && id !== "charts") next = next.filter((t) => kind(t) !== "chart");
  if (k === "chart") next = next.filter((t) => kind(t) !== "cat");
  return [...next, id];
}

function Viewer({ el, onClose }: { el: El; onClose: () => void }) {
  const [showCode, setShowCode] = useState(false);
  const [copied, copy] = useCopy();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <div aria-label={el.title} aria-modal="true" className="relative flex h-[min(84vh,780px)] w-[min(1100px,100%)] flex-col overflow-hidden rounded-2xl border bg-[var(--card)] shadow-2xl" onClick={(e) => e.stopPropagation()} role="dialog">
        <div className="flex items-center gap-1 border-b py-2 pr-2 pl-5">
          <div className="min-w-0 flex-1"><b className="font-medium text-sm">{el.title}</b><p className="truncate text-neutral-500 text-xs">{el.desc}</p></div>
          {el.code ? <IconBtn label={showCode ? "Show preview" : "Show code"} on={showCode} onClick={() => setShowCode((s) => !s)}><Code2 size={15} /></IconBtn> : null}
          <IconBtn label={copied ? "Copied" : el.code ? "Copy code" : "Copy install command"} onClick={() => copy(el.copy)}>{copied ? <Check size={15} /> : <Copy size={15} />}</IconBtn>
          <IconBtn label="Close" onClick={onClose}><X size={16} /></IconBtn>
        </div>
        {showCode && el.code ? (
          <pre className="flex-1 overflow-auto bg-neutral-50 p-5 font-mono text-[12.5px] leading-relaxed dark:bg-neutral-950"><code>{el.code}</code></pre>
        ) : (
          <div className="stage relative flex-1 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:14px_14px]">
            <Fit el={el} live pad={32} />
          </div>
        )}
      </div>
    </div>
  );
}

function FontCard({ f, text, onText, picked, onPick }: { f: Font; text: string; onText: (t: string) => void; picked: boolean; onPick: () => void }) {
  const [w, setW] = useState(Math.min(500, f.max));
  const [size, setSize] = useState(56);
  const [italic, setItalic] = useState(false);
  const [copied, copy] = useCopy();
  const css = `@font-face {\n  font-family: "${f.name}";\n  src: url("fonts/${f.name}-Variable.woff2") format("woff2");\n  font-weight: ${f.min} ${f.max};\n  font-display: swap;\n}\n\nfont-family: ${fontStack(f)};`;
  const steps = Array.from({ length: (f.max - f.min) / 100 + 1 }, (_, i) => f.min + i * 100);
  const slider = "h-1 w-full cursor-pointer accent-neutral-900 dark:accent-neutral-100";
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border bg-[var(--card)]" id={`font-${f.slug}`}>
      <div className="flex items-center gap-0.5 border-b py-1.5 pr-1.5 pl-4">
        <h3 className="min-w-0 flex-1 truncate text-sm"><b className="font-medium">{f.name}</b> <span className="text-neutral-500">· {f.kind} · {f.min}–{f.max}</span></h3>
        <IconBtn label={copied ? "Copied" : "Copy CSS"} onClick={() => copy(css)}>{copied ? <Check size={14} /> : <Copy size={14} />}</IconBtn>
        <a aria-label="Open on Fontshare" className="grid size-8 shrink-0 place-items-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100" href={`https://www.fontshare.com/fonts/${f.slug}`} rel="noopener" target="_blank" title="Open on Fontshare"><ArrowUpRight size={15} /></a>
        <IconBtn label={picked ? "Stop previewing elements in this font" : "Preview all elements in this font"} on={picked} onClick={onPick}><Type className={picked ? "text-[var(--foreground)]" : ""} size={15} /></IconBtn>
      </div>
      <div
        className="min-h-[200px] flex-1 overflow-hidden px-6 py-6 leading-[1.08] outline-none [overflow-wrap:anywhere]"
        contentEditable
        onBlur={(e) => onText(e.currentTarget.textContent || "")}
        spellCheck={false}
        style={{ fontFamily: fontStack(f), fontWeight: w, fontSize: size, fontStyle: italic ? "italic" : "normal" }}
        suppressContentEditableWarning
      >
        {text}
      </div>
      <div className="flex gap-3 overflow-x-auto px-6 pb-4 text-[22px] [scrollbar-width:none]" style={{ fontFamily: fontStack(f) }}>
        {steps.map((n) => (
          <button className={`shrink-0 rounded-md px-1 ${n === w ? "text-[var(--foreground)]" : "text-neutral-400"}`} key={n} onClick={() => setW(n)} style={{ fontWeight: n }} title={`${n}`} type="button">Aa</button>
        ))}
      </div>
      <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-4 border-t px-4 py-3 text-[12px] text-neutral-500">
        <label className="grid gap-1">Weight {w}<input aria-label="Weight" className={slider} max={f.max} min={f.min} onChange={(e) => setW(+e.target.value)} step={1} type="range" value={w} /></label>
        <label className="grid gap-1">Size {size}px<input aria-label="Size" className={slider} max={120} min={14} onChange={(e) => setSize(+e.target.value)} type="range" value={size} /></label>
        <button aria-pressed={italic} className={`h-8 rounded-full border px-3 italic ${italic ? "bg-[var(--foreground)] text-[var(--background)]" : ""}`} onClick={() => setItalic((i) => !i)} type="button">Italic</button>
      </div>
    </article>
  );
}

function FontsView({ font, setFont }: { font: string; setFont: (f: string) => void }) {
  const [text, setText] = useState("Build the library once, reuse it everywhere.");
  return (
    <>
      {FONTS.map((f) => <FontCard f={f} key={f.slug} onPick={() => setFont(font === f.name ? "" : f.name)} onText={setText} picked={font === f.name} text={text} />)}
    </>
  );
}

export default function App() {
  const [tags, setTags] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [picks, setPicks] = useState<string[]>(loadPicks);
  const [open, setOpen] = useState<El | null>(null);
  const [font, setFont] = useState<string>(() => { try { return localStorage.getItem("ui-font") || ""; } catch { return ""; } });
  useEffect(() => {
    const root = document.documentElement, f = FONTS.find((x) => x.name === font);
    if (f) { root.dataset.previewFont = f.name; root.style.setProperty("--preview-font", fontStack(f)); }
    else { delete root.dataset.previewFont; root.style.removeProperty("--preview-font"); }
    try { localStorage.setItem("ui-font", font); } catch {}
  }, [font]);
  const [dark, setDark] = useState(() => matchMedia("(prefers-color-scheme: dark)").matches);
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => { const t = root.dataset.theme; if (t === "dark" || t === "light") setDark(t === "dark"); };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  useEffect(() => { try { localStorage.setItem("kk-picks", JSON.stringify(picks)); } catch {} }, [picks]);
  // On the live site, picks saved in the repo's buckets.json are the starting set.
  useEffect(() => {
    let saved = false;
    try { saved = !!localStorage.getItem("kk-picks-edited"); } catch {}
    if (saved) return;
    fetch("buckets.json").then((r) => (r.ok ? r.json() : null)).then((b) => { if (Array.isArray(b?.picks)) setPicks(b.picks); }).catch(() => {});
  }, []);
  const toggle = (s: string) => { try { localStorage.setItem("kk-picks-edited", "1"); } catch {} ; setPicks((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s])); };

  const term = q.startsWith("#") ? "" : q.trim().toLowerCase();
  const shown = useMemo(() => {
    const cat = tags.find((t) => kind(t) === "cat");
    const chart = tags.find((t) => kind(t) === "chart")?.slice(6);
    return ELEMENTS.filter((e) =>
      (!tags.includes("picks") || picks.includes(e.id)) &&
      (!cat || e.cat === cat) &&
      (!chart || e.chart === chart) &&
      (!term || `${e.title} ${e.id} ${e.desc} ${e.chart ?? ""}`.toLowerCase().includes(term)));
  }, [tags, picks, term]);

  const cat = tags.find((t) => kind(t) === "cat");
  const chartTag = tags.find((t) => kind(t) === "chart");
  const inCharts = cat === "charts" || !!chartTag;
  const activeTab = inCharts ? "charts" : tags.length === 0 ? "all" : tags.length === 1 ? tags[0] : "";
  const tabCls = (on: boolean) => `shrink-0 border-b-2 py-2.5 text-[13px] transition ${on ? "border-[var(--foreground)] text-[var(--foreground)]" : "border-transparent text-neutral-500 hover:text-[var(--foreground)]"}`;
  const pillCls = (on: boolean) => `shrink-0 rounded-full px-3 py-1 text-[12.5px] transition ${on ? "bg-[var(--foreground)] text-[var(--background)]" : "text-neutral-500 hover:text-[var(--foreground)]"}`;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-[60] border-b bg-[var(--background)]/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1320px] items-center gap-2 px-4 pt-4 sm:px-8">
          <h1 className="flex-1 font-semibold text-lg tracking-tight">UI/UX Library</h1>
          <label className="relative flex h-8 items-center gap-1.5 rounded-full border pr-2.5 pl-3 text-[13px] text-neutral-600 dark:text-neutral-400" title="Preview every element in one of your fonts">
            <Type size={14} />
            <select aria-label="Preview font" className="cursor-pointer appearance-none bg-transparent pr-3 outline-none" onChange={(e) => setFont(e.target.value)} style={font ? { fontFamily: fontStack(FONTS.find((x) => x.name === font)!) } : undefined} value={font}>
              <option value="">Original fonts</option>
              {FONTS.map((f) => <option key={f.name} value={f.name}>{f.name}</option>)}
            </select>
            <span aria-hidden="true" className="pointer-events-none absolute right-2.5 text-[9px]">▼</span>
          </label>
          <IconBtn label={dark ? "Light previews" : "Dark previews"} onClick={() => setDark((d) => !d)}>{dark ? <Sun size={15} /> : <Moon size={15} />}</IconBtn>
          <a className="flex items-center gap-2 rounded-full border py-1 pr-3 pl-1.5 text-[13px] text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white" href="https://kokonutui.com" rel="noopener" target="_blank" title="Components by Kokonut UI (MIT)">
            <KokonutLogo size={20} /><span className="hidden sm:inline">Kokonut UI</span>
          </a>
          <a className="flex items-center gap-2 rounded-full border py-1 pr-3 pl-2.5 text-[13px] text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white" href="https://bklit.com/charts" rel="noopener" target="_blank" title="Charts by Bklit UI (MIT)">
            <span className="grid h-5 place-items-center"><BklitLogo size={12} theme={dark ? "dark" : "light"} /></span><span className="hidden sm:inline">Bklit UI</span>
          </a>
        </div>
        <div className="mx-auto max-w-[1320px] px-4 pt-4 sm:px-8">
          <TagSearch q={q} setQ={setQ} setTags={setTags} tags={tags} />
        </div>
        <nav className="mx-auto mt-2 flex max-w-[1320px] gap-5 overflow-x-auto px-4 [scrollbar-width:none] sm:px-8">
          {[["all", "All"] as [string, string], ["picks", "My picks"] as [string, string], ...CATS].map(([id, l]) => (
            <button className={tabCls(activeTab === id)} key={id} onClick={() => setTags(id === "all" ? [] : [id])} type="button">{l}</button>
          ))}
        </nav>
        {inCharts ? (
          <div className="mx-auto flex max-w-[1320px] gap-1 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none] sm:px-8">
            <button className={pillCls(!chartTag)} onClick={() => setTags(withTag(tags.filter((t) => kind(t) !== "chart"), "charts"))} type="button">All charts</button>
            {CHART_TAGS.map(([id, l]) => (
              <button className={pillCls(chartTag === id)} key={id} onClick={() => setTags(withTag(tags, id))} type="button">{l}</button>
            ))}
          </div>
        ) : null}
      </header>
      <main className={`mx-auto grid max-w-[1320px] grid-cols-1 gap-4 px-4 py-6 sm:px-8 ${cat === "fonts" ? "lg:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
        {cat === "fonts" ? <FontsView font={font} setFont={setFont} /> : shown.map((e) => <Card el={e} key={e.id} onOpen={() => setOpen(e)} onPick={() => toggle(e.id)} picked={picks.includes(e.id)} />)}
        {cat !== "fonts" && shown.length === 0 ? <p className="col-span-full py-24 text-center text-neutral-500 text-sm">{tags.includes("picks") && !picks.length ? "Star an element to add it to My picks." : "Nothing matches."}</p> : null}
      </main>
      {open ? <Viewer el={open} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}
