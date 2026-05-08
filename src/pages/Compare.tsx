import MobileShell from "@/components/MobileShell";
import PageHeader from "@/components/PageHeader";
import realImg from "@/assets/real-lipstick.jpg";
import fakeImg from "@/assets/fake-lipstick.jpg";
import { useMemo, useState, useRef, useCallback } from "react";
import { Package, Tag, Sparkles, IndianRupee, ChevronLeft, ChevronRight, Check, X, ShieldCheck, Share2 } from "lucide-react";

type Category = {
  id: string;
  label: string;
  icon: typeof Package;
  weight: number;
  diffs: { real: string; fake: string; tip?: string }[];
};

const CATEGORIES: Category[] = [
  {
    id: "packaging",
    label: "Packaging",
    icon: Package,
    weight: 25,
    diffs: [
      { real: "Sharp matte black box", fake: "Glossy with uneven coat", tip: "Counterfeits often skip the matte lamination step." },
      { real: "Crisp logo embossing", fake: "Faded printed logo" },
      { real: "Tight magnetic seal", fake: "Loose cardboard flap" },
    ],
  },
  {
    id: "label",
    label: "Label",
    icon: Tag,
    weight: 25,
    diffs: [
      { real: "Brand spelled correctly", fake: "Subtle typos / smudge", tip: "Look closely at the ™ and ® marks." },
      { real: "Batch code embossed", fake: "Sticker that peels off" },
      { real: "Crisp font weight", fake: "Bold, blurry letters" },
    ],
  },
  {
    id: "product",
    label: "Product",
    icon: Sparkles,
    weight: 30,
    diffs: [
      { real: "Smooth bullet, no marks", fake: "Visible mold seams" },
      { real: "Clicks shut firmly", fake: "Wobbly fit" },
      { real: "Even shade colour", fake: "Inconsistent pigment", tip: "Swatch test under daylight, not store light." },
    ],
  },
  {
    id: "price",
    label: "Price",
    icon: IndianRupee,
    weight: 20,
    diffs: [
      { real: "Within ₹3,200–₹3,900", fake: "Below ₹2,000 (38% drop)", tip: "If it's too cheap, it's a red flag." },
      { real: "Authorized seller", fake: "Random Insta reseller" },
      { real: "GST invoice provided", fake: "No bill / handwritten" },
    ],
  },
];

const Compare = () => {
  const [activeId, setActiveId] = useState(CATEGORIES[0].id);
  const wrap = useRef<HTMLDivElement>(null);
  const realLayer = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const rect = useRef<{ left: number; width: number } | null>(null);
  const rafId = useRef<number | null>(null);
  const pending = useRef<number>(50);
  const dragging = useRef(false);

  const active = useMemo(() => CATEGORIES.find((c) => c.id === activeId)!, [activeId]);
  const totalDiffs = useMemo(() => CATEGORIES.reduce((s, c) => s + c.diffs.length, 0), []);

  const flush = useCallback(() => {
    rafId.current = null;
    const pct = pending.current;
    if (realLayer.current) realLayer.current.style.width = pct + "%";
    if (handle.current) handle.current.style.left = pct + "%";
  }, []);

  const SNAPS = [25, 50, 75];
  const SNAP_THRESHOLD = 6;
  const schedule = useCallback((clientX: number) => {
    const r = rect.current;
    if (!r) return;
    let pct = Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100));
    for (const s of SNAPS) {
      if (Math.abs(pct - s) < SNAP_THRESHOLD) { pct = s; break; }
    }
    if (pct === pending.current) return;
    pending.current = pct;
    if (rafId.current == null) rafId.current = requestAnimationFrame(flush);
  }, [flush]);

  const snapTo = useCallback((pct: number) => {
    pending.current = pct;
    if (rafId.current == null) rafId.current = requestAnimationFrame(flush);
  }, [flush]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (!wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    rect.current = { left: r.left, width: r.width };
    dragging.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    schedule(e.clientX);
  }, [schedule]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging.current) return;
    schedule(e.clientX);
  }, [schedule]);

  const onPointerUp = useCallback(() => {
    dragging.current = false;
    rect.current = null;
    if (rafId.current != null) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
  }, []);

  return (
    <MobileShell>
      <PageHeader title="Real vs Fake" />

      <div className="px-5 flex items-start justify-between gap-3">
        <div>
          <p className="text-2xl font-display font-semibold leading-tight">Spot the difference.</p>
          <p className="text-sm text-muted-foreground mt-1">{totalDiffs} expert checks across {CATEGORIES.length} areas.</p>
        </div>
        <button className="shrink-0 w-10 h-10 rounded-full bg-card shadow-soft flex items-center justify-center text-primary" aria-label="Share">
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {/* Interactive slider compare */}
      <div className="mx-5 mt-5">
        <div
          ref={wrap}
          className="relative rounded-3xl overflow-hidden shadow-card select-none touch-none h-64 bg-secondary"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {/* Fake (base layer) */}
          <img src={fakeImg} alt="Fake reference" className="absolute inset-0 w-full h-full object-cover" loading="lazy" width={800} height={800} />
          <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-verdict-fake text-primary-foreground shadow-soft z-10">Fake</span>

          {/* Real (clipped overlay) */}
          <div ref={realLayer} className="absolute inset-y-0 left-0 overflow-hidden will-change-[width]" style={{ width: "50%" }}>
            <img src={realImg} alt="Real reference" className="absolute inset-0 h-full object-cover" style={{ width: "100vw", maxWidth: "none" }} loading="lazy" width={800} height={800} />
            <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-verdict-real text-primary-foreground shadow-soft">Real</span>
          </div>

          {/* Handle */}
          <div ref={handle} className="absolute top-0 bottom-0 z-20 pointer-events-none will-change-[left]" style={{ left: "50%", transform: "translateX(-50%)" }}>
            <div className="w-px h-full bg-primary-foreground/80 mx-auto" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-card shadow-card flex items-center justify-center gap-0.5">
              <ChevronLeft className="w-3 h-3 text-primary" />
              <ChevronRight className="w-3 h-3 text-primary" />
            </div>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-center gap-2">
          {SNAPS.map((s) => (
            <button
              key={s}
              onClick={() => snapTo(s)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-card border border-border text-muted-foreground hover:text-primary hover:border-primary/40 transition"
            >
              {s === 25 ? "Mostly fake" : s === 50 ? "50 / 50" : "Mostly real"}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground mt-1 text-center">Drag or tap a snap point</p>
      </div>

      {/* Category pills */}
      <div className="mt-5 px-5 flex gap-2 overflow-x-auto scrollbar-hide pb-2">
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          const isActive = c.id === activeId;
          return (
            <button
              key={c.id}
              onClick={() => setActiveId(c.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                isActive ? "bg-berry text-primary-foreground shadow-glow" : "bg-card text-muted-foreground border border-border"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {c.label}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? "bg-primary-foreground/20" : "bg-secondary text-primary"}`}>
                {c.weight}%
              </span>
            </button>
          );
        })}
      </div>

      {/* Section header */}
      <div className="mx-5 mt-2 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-verdict-real" />
        <h3 className="text-sm font-semibold">{active.label} checks</h3>
        <span className="ml-auto text-[10px] uppercase tracking-widest text-muted-foreground">
          {active.diffs.length} signals
        </span>
      </div>

      {/* Diff cards */}
      <div className="mx-5 mt-3 space-y-3">
        {active.diffs.map((d, i) => (
          <div key={i} className="bg-card rounded-2xl p-4 shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Signal {String(i + 1).padStart(2, "0")}
              </p>
              <span className="text-[10px] font-semibold text-primary">{active.label}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-verdict-real-soft p-3 relative">
                <div className="flex items-center gap-1.5 mb-1">
                  <Check className="w-3 h-3 text-verdict-real" strokeWidth={3} />
                  <p className="text-[10px] font-bold text-verdict-real uppercase">Real</p>
                </div>
                <p className="text-sm leading-snug">{d.real}</p>
              </div>
              <div className="rounded-xl bg-verdict-fake-soft p-3 relative">
                <div className="flex items-center gap-1.5 mb-1">
                  <X className="w-3 h-3 text-verdict-fake" strokeWidth={3} />
                  <p className="text-[10px] font-bold text-verdict-fake uppercase">Fake</p>
                </div>
                <p className="text-sm leading-snug">{d.fake}</p>
              </div>
            </div>
            {d.tip && (
              <p className="mt-3 text-xs text-muted-foreground border-l-2 border-primary/40 pl-2.5">
                💡 {d.tip}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="h-4" />
    </MobileShell>
  );
};

export default Compare;
