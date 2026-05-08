import { CheckCircle2, AlertTriangle, ShieldAlert, Share2, Flag, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import MobileShell from "@/components/MobileShell";
import PageHeader from "@/components/PageHeader";
import TrustRing from "@/components/TrustRing";
import productImg from "@/assets/lipstick-product.jpg";

// Demo: SUSPICIOUS verdict
const verdict = "suspect" as "real" | "fake" | "suspect";
const score = 64;
const confidence = 87;

const config = {
  real:    { label: "Authentic",    bg: "bg-real",    icon: CheckCircle2,  text: "This looks like the real deal." },
  fake:    { label: "Likely Fake",  bg: "bg-fake",    icon: ShieldAlert,   text: "Multiple red flags detected." },
  suspect: { label: "Suspicious",   bg: "bg-suspect", icon: AlertTriangle, text: "Some signals don't add up." },
}[verdict];

const breakdown = [
  { label: "Packaging Integrity", weight: "40%", value: 72, tone: "verdict-suspect" },
  { label: "Price Legitimacy",    weight: "30%", value: 55, tone: "verdict-fake" },
  { label: "Seller Risk",         weight: "30%", value: 68, tone: "verdict-suspect" },
];

const reasons = [
  "Logo embossing slightly uneven",
  "Listed price 38% below MRP",
  "Seller has 12 prior fake reports",
];

const Result = () => {
  const Icon = config.icon;
  return (
    <MobileShell>
      <PageHeader title="Verification Result" showShare />

      {/* Verdict banner */}
      <div className={`mx-5 mt-2 rounded-3xl ${config.bg} text-primary-foreground p-6 shadow-verdict relative overflow-hidden`}>
        <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-primary-foreground/10" />
        <div className="absolute -bottom-10 -left-6 w-32 h-32 rounded-full bg-primary-foreground/10" />
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-foreground/20 backdrop-blur text-[11px] font-semibold uppercase tracking-widest">
            <Icon className="w-3.5 h-3.5" /> Verdict
          </div>
          <h2 className="text-4xl font-display font-semibold mt-3">{config.label}</h2>
          <p className="text-sm opacity-90 mt-1">{config.text}</p>
          <p className="text-xs opacity-75 mt-3">Confidence · {confidence}%</p>
        </div>
      </div>

      {/* Trust ring */}
      <div className="flex flex-col items-center mt-8">
        <TrustRing score={score} variant={verdict} />
      </div>

      {/* Product strip */}
      <div className="mx-5 mt-6 p-3 rounded-2xl bg-card shadow-soft flex items-center gap-3">
        <img src={productImg} alt="" className="w-14 h-14 rounded-xl object-cover" loading="lazy" width={800} height={800} />
        <div className="flex-1">
          <p className="text-sm font-semibold">Rouge Allure 99</p>
          <p className="text-xs text-muted-foreground">Chanel · Pirate</p>
        </div>
        <Link to="/product" className="text-primary"><ChevronRight className="w-5 h-5" /></Link>
      </div>

      {/* Breakdown */}
      <div className="mx-5 mt-6">
        <h3 className="text-base font-display font-semibold mb-3">Score breakdown</h3>
        <div className="space-y-3">
          {breakdown.map((b) => (
            <div key={b.label} className="bg-card rounded-2xl p-4 shadow-soft">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold">{b.label}</span>
                <span className="text-muted-foreground text-xs">Weight {b.weight}</span>
              </div>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${b.value}%`,
                      background: `hsl(var(--${b.tone}))`,
                    }}
                  />
                </div>
                <span className="text-sm font-semibold tabular-nums w-8 text-right">{b.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Key reasons */}
      <div className="mx-5 mt-6">
        <h3 className="text-base font-display font-semibold mb-3">Why this score</h3>
        <ul className="space-y-2">
          {reasons.map((r) => (
            <li key={r} className="flex items-start gap-3 bg-card rounded-2xl p-3.5 shadow-soft">
              <span className="w-1.5 h-1.5 rounded-full bg-verdict-suspect mt-2 shrink-0" />
              <span className="text-sm">{r}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="mx-5 mt-7 grid grid-cols-2 gap-3">
        <button className="py-3.5 rounded-2xl bg-berry text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 shadow-glow">
          <Share2 className="w-4 h-4" /> Share Card
        </button>
        <Link to="/report" className="py-3.5 rounded-2xl bg-card border border-border font-semibold text-sm flex items-center justify-center gap-2">
          <Flag className="w-4 h-4" /> Report Fake
        </Link>
      </div>
    </MobileShell>
  );
};

export default Result;
