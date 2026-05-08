import { ShieldCheck, Users, ChevronRight, Info, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import MobileShell from "@/components/MobileShell";
import PageHeader from "@/components/PageHeader";
import productImg from "@/assets/lipstick-product.jpg";

const Product = () => {
  return (
    <MobileShell>
      <PageHeader transparent showShare />
      <div className="-mt-14">
        <div className="bg-hero pt-20 pb-8 px-5 rounded-b-[2.5rem]">
          <div className="flex items-end gap-4">
            <div className="w-32 h-40 rounded-3xl overflow-hidden bg-card shadow-card">
              <img src={productImg} alt="Rouge Allure 99" className="w-full h-full object-cover" width={800} height={800} />
            </div>
            <div className="flex-1 pb-2">
              <p className="text-xs uppercase tracking-widest text-primary/70 font-semibold">Chanel</p>
              <h1 className="text-2xl font-display font-semibold leading-tight">Rouge Allure</h1>
              <p className="text-sm text-muted-foreground">Shade 99 · Pirate</p>
              <div className="inline-flex items-center gap-1 mt-2 px-2.5 py-1 rounded-full bg-verdict-real-soft text-verdict-real text-xs font-semibold">
                <ShieldCheck className="w-3 h-3" /> 84 Avg Trust
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="mx-5 -mt-5 grid grid-cols-3 gap-2 bg-card rounded-2xl p-4 shadow-card">
        <Stat label="Authentic Price" value="₹3,650" sub="₹3,200 – ₹3,900" />
        <Stat label="Reports" value="12" sub="last 30 days" />
        <Stat label="Verified" value="8.4k" sub="by community" />
      </div>

      {/* CTA */}
      <div className="mx-5 mt-5 grid grid-cols-2 gap-3">
        <Link to="/verify" className="py-3.5 rounded-2xl bg-berry text-primary-foreground font-semibold text-sm text-center shadow-glow">
          Verify mine
        </Link>
        <Link to="/compare" className="py-3.5 rounded-2xl bg-card border border-border font-semibold text-sm text-center">
          Real vs Fake
        </Link>
      </div>

      {/* Batch guide */}
      <Section title="Batch code guide" icon={Tag}>
        <p className="text-sm text-muted-foreground mb-3">Genuine codes follow <span className="font-semibold text-foreground">M{`{YY}`}{`{batch}`}</span>, embossed under the cap.</p>
        <div className="grid grid-cols-3 gap-2">
          {["M24A1", "M24B7", "M25C3"].map((c) => (
            <div key={c} className="rounded-xl bg-secondary text-primary text-center py-2.5 font-mono text-sm font-semibold tracking-widest">{c}</div>
          ))}
        </div>
      </Section>

      {/* Tips */}
      <Section title="Spot the fake" icon={Info}>
        <ul className="space-y-2.5">
          {[
            "Logo embossing should feel deep, not printed",
            "Bullet has a magnetic snap — fakes click loosely",
            "Inner sleeve is matte black, never glossy",
          ].map((t) => (
            <li key={t} className="flex items-start gap-3 text-sm">
              <span className="w-5 h-5 rounded-full bg-verdict-real-soft text-verdict-real text-[10px] flex items-center justify-center font-bold mt-0.5">✓</span>
              {t}
            </li>
          ))}
        </ul>
      </Section>

      {/* Community */}
      <Section title="Community reports" icon={Users}>
        {[
          { user: "Riya M.", text: "Bought from local store, glitter on cap — fake.", verdict: "fake" },
          { user: "Aisha K.", text: "Nykaa delivery, perfect packaging.", verdict: "real" },
        ].map((r) => (
          <div key={r.user} className="flex items-start gap-3 py-3 border-b border-border/60 last:border-0">
            <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-primary text-sm font-semibold">{r.user[0]}</div>
            <div className="flex-1">
              <p className="text-sm font-semibold">{r.user}</p>
              <p className="text-xs text-muted-foreground">{r.text}</p>
            </div>
            <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${r.verdict === "fake" ? "bg-verdict-fake-soft text-verdict-fake" : "bg-verdict-real-soft text-verdict-real"}`}>
              {r.verdict}
            </span>
          </div>
        ))}
        <Link to="/report" className="mt-3 flex items-center justify-between text-sm text-primary font-semibold">
          Report a fake you found <ChevronRight className="w-4 h-4" />
        </Link>
      </Section>
    </MobileShell>
  );
};

const Stat = ({ label, value, sub }: { label: string; value: string; sub: string }) => (
  <div className="text-center">
    <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</p>
    <p className="font-display text-lg font-semibold mt-1">{value}</p>
    <p className="text-[10px] text-muted-foreground">{sub}</p>
  </div>
);

const Section = ({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) => (
  <div className="mx-5 mt-6 bg-card rounded-2xl p-5 shadow-soft">
    <h3 className="flex items-center gap-2 text-base font-display font-semibold mb-3">
      <Icon className="w-4 h-4 text-primary" /> {title}
    </h3>
    {children}
  </div>
);

export default Product;
