import { Search, ScanLine, Sparkles, ShieldCheck, ChevronRight, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import MobileShell from "@/components/MobileShell";
import { useAuth } from "@/contexts/AuthContext";
import heroImg from "@/assets/hero-lipstick.jpg";
import productImg from "@/assets/lipstick-product.jpg";

const trending = [
  { name: "Velvet Matte 04", brand: "Maybelline", score: 94, variant: "real" },
  { name: "Ruby Woo", brand: "MAC", score: 38, variant: "fake" },
  { name: "Rouge Allure 99", brand: "Chanel", score: 72, variant: "suspect" },
];

const verdictChip = (v: string) => {
  if (v === "real") return "bg-verdict-real-soft text-verdict-real";
  if (v === "fake") return "bg-verdict-fake-soft text-verdict-fake";
  return "bg-verdict-suspect-soft text-verdict-suspect";
};

const Home = () => {
  const { user, profile } = useAuth();
  const name = profile?.display_name || user?.email?.split("@")[0];
  const initial = (name?.[0] || "A").toUpperCase();
  return (
    <MobileShell>
      <div className="bg-hero pb-8 pt-6 px-5 rounded-b-[2.5rem]">
        <div className="flex items-center justify-between mb-6">
          <div className="select-none pointer-events-none">
            <p className="text-xs uppercase tracking-[0.2em] text-primary/70 font-semibold">AuthenGlow</p>
            <h1 className="text-2xl font-display font-semibold text-foreground">{name ? `Hey, ${name} ✨` : "Welcome ✨"}</h1>
          </div>
          {user && (
            <Link to="/profile" className="w-11 h-11 rounded-full bg-berry text-primary-foreground flex items-center justify-center font-semibold shadow-glow select-none [webkit-user-select:none] cursor-default">
              <span className="select-none [webkit-user-select:none] cursor-default">{initial}</span>
            </Link>
          )}
        </div>

        <Link to="/search" className="flex items-center gap-3 bg-card shadow-card rounded-2xl px-4 py-3.5 mb-6">
          <Search className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground flex-1">Search lipstick, brand, batch…</span>
          <span className="text-[10px] font-semibold px-2 py-1 rounded-md bg-secondary text-primary">⌘K</span>
        </Link>

        {/* Hero CTA */}
        <Link to="/verify" className="block relative overflow-hidden rounded-3xl bg-berry shadow-verdict">
          <div className="absolute inset-0 opacity-30">
            <img src={heroImg} alt="" className="w-full h-full object-cover object-right" width={1024} height={1280} />
          </div>
          <div className="relative p-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-foreground/15 backdrop-blur text-primary-foreground text-[11px] font-medium mb-3">
              <Sparkles className="w-3 h-3" /> Instant verdict in 3s
            </div>
            <h2 className="text-3xl font-display font-semibold text-primary-foreground leading-tight max-w-[14ch]">
              Is this lipstick real?
            </h2>
            <p className="text-primary-foreground/80 text-sm mt-2 max-w-[24ch]">Snap, scan, and know before you buy.</p>
            <div className="mt-5 inline-flex items-center gap-2 bg-primary-foreground text-primary px-5 py-2.5 rounded-full text-sm font-semibold shadow-soft">
              <ScanLine className="w-4 h-4" /> Verify Now
            </div>
          </div>
        </Link>
      </div>

      {/* Quick actions */}
      <div className="px-5 mt-6 grid grid-cols-3 gap-3">
        {[
          { to: "/verify", icon: ScanLine, label: "Scan", tone: "bg-secondary text-primary" },
          { to: "/batch", icon: ShieldCheck, label: "Batch Code", tone: "bg-accent text-primary" },
          { to: "/compare", icon: Sparkles, label: "Compare", tone: "bg-verdict-real-soft text-verdict-real" },
        ].map((a) => (
          <Link key={a.label} to={a.to} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-card shadow-soft">
            <span className={`w-11 h-11 rounded-xl flex items-center justify-center ${a.tone}`}>
              <a.icon className="w-5 h-5" />
            </span>
            <span className="text-xs font-medium">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* Trust banner */}
      <div className="px-5 mt-6">
        <div className="rounded-2xl bg-card-soft border border-border/60 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-verdict-real-soft flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-verdict-real" />
          </div>
          <div className="flex-1">
            <p className="text-[18px] font-light text-[#1A1A2E] tracking-[0.06em] [font-family:'Josefin Sans',sans-serif]">128,420 lipsticks verified</p>
            <p className="mt-[3px] font-ui text-[11px] font-normal uppercase tracking-[0.07em] text-[#7A7A8C]">By India's most trusted beauty community</p>
          </div>
        </div>
      </div>

      {/* Trending */}
      <div className="px-5 mt-7">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-display font-semibold flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" /> Trending checks
          </h3>
          <Link to="/search" className="text-xs text-primary font-semibold">See all</Link>
        </div>
        <div className="space-y-3">
          {trending.map((p) => (
            <Link key={p.name} to="/product" className="flex items-center gap-3 p-3 rounded-2xl bg-card shadow-soft">
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-secondary shrink-0">
                <img src={productImg} alt={p.name} loading="lazy" className="w-full h-full object-cover" width={800} height={800} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate font-ui text-[15px] font-normal text-[#1A1A2E] tracking-[0.01em]">{p.name}</p>
                <p className="mt-[2px] font-ui text-[12px] font-normal uppercase tracking-[0.06em] text-[#7A7A8C]">{p.brand}</p>
              </div>
              <span className={`font-display text-[16px] font-medium px-2.5 py-1 rounded-full ${verdictChip(p.variant)}`}>{p.score}</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </div>

      {/* Edu */}
      <div className="px-5 mt-7">
        <h3 className="text-lg font-display font-semibold mb-3">Learn to spot fakes</h3>
        <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-5 px-5 pb-2">
          {["Decode batch codes", "Top 5 fake giveaways", "Know your seller"].map((t, i) => (
            <div key={t} className="min-w-[220px] rounded-2xl bg-berry text-primary-foreground p-4 shadow-soft">
              <p className="text-[11px] uppercase tracking-widest opacity-70">Guide 0{i + 1}</p>
              <p className="font-display text-lg font-semibold mt-1 leading-snug">{t}</p>
              <p className="text-xs opacity-80 mt-3">3 min read →</p>
            </div>
          ))}
        </div>
      </div>
    </MobileShell>
  );
};

export default Home;
