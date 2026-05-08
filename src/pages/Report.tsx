import { Camera, X, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import MobileShell from "@/components/MobileShell";
import PageHeader from "@/components/PageHeader";

const flags = ["Wrong logo", "Smudged text", "Cheap packaging", "Bullet wobble", "Off shade", "No batch code"];

const Report = () => {
  const [selected, setSelected] = useState<string[]>(["Wrong logo"]);
  const toggle = (f: string) =>
    setSelected((s) => (s.includes(f) ? s.filter((x) => x !== f) : [...s, f]));

  return (
    <MobileShell>
      <PageHeader title="Report Fake" />
      <div className="px-5">
        <p className="text-2xl font-display font-semibold leading-tight">Help others stay safe.</p>
        <p className="text-sm text-muted-foreground mt-1">Your report joins 12k+ community signals.</p>
      </div>

      {/* Photos */}
      <div className="px-5 mt-6">
        <label className="text-xs uppercase tracking-widest text-muted-foreground">Photos · max 5</label>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <button className="aspect-square rounded-2xl border-2 border-dashed border-primary/30 bg-card-soft flex flex-col items-center justify-center gap-1 text-primary">
            <Camera className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Add</span>
          </button>
          {[1, 2].map((i) => (
            <div key={i} className="aspect-square rounded-2xl bg-secondary relative overflow-hidden">
              <button className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-card flex items-center justify-center shadow-soft">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Indicators */}
      <div className="px-5 mt-6">
        <label className="text-xs uppercase tracking-widest text-muted-foreground">What looks fake?</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {flags.map((f) => {
            const on = selected.includes(f);
            return (
              <button
                key={f}
                onClick={() => toggle(f)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition ${
                  on ? "bg-berry text-primary-foreground shadow-glow" : "bg-card border border-border text-muted-foreground"
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {/* Seller */}
      <div className="px-5 mt-6 space-y-3">
        <Field label="Seller / Platform" placeholder="Nykaa, Amazon, local store…" />
        <Field label="Price paid (₹)" placeholder="₹1,200" />
        <div>
          <label className="text-xs uppercase tracking-widest text-muted-foreground">Notes</label>
          <textarea
            rows={3}
            placeholder="Describe what felt off…"
            className="w-full mt-2 px-4 py-3 rounded-2xl bg-card shadow-soft text-sm outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      <div className="px-5 mt-7">
        <Link to="/result" className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-berry text-primary-foreground font-semibold shadow-glow">
          Submit Report <ChevronRight className="w-4 h-4" />
        </Link>
        <p className="text-[11px] text-center text-muted-foreground mt-3">Reviewed within 24h · You'll be notified</p>
      </div>
    </MobileShell>
  );
};

const Field = ({ label, placeholder }: { label: string; placeholder: string }) => (
  <div>
    <label className="text-xs uppercase tracking-widest text-muted-foreground">{label}</label>
    <input
      placeholder={placeholder}
      className="w-full mt-2 px-4 py-3 rounded-2xl bg-card shadow-soft text-sm outline-none focus:ring-2 focus:ring-primary/30"
    />
  </div>
);

export default Report;
