import { Camera, Upload, Hash, Search as SearchIcon, ScanLine, X } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MobileShell from "@/components/MobileShell";
import PageHeader from "@/components/PageHeader";
import BarcodeScanner from "@/components/BarcodeScanner";

const tabs = [
  { id: "photo", label: "Photo", icon: Camera },
  { id: "batch", label: "Batch", icon: Hash },
  { id: "name", label: "Name", icon: SearchIcon },
];

const Verify = () => {
  const [tab, setTab] = useState("photo");
  const [scanning, setScanning] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const navigate = useNavigate();

  const runScan = () => {
    setScanning(true);
    setTimeout(() => navigate("/result"), 1800);
  };

  const handleDetected = (raw: string) => {
    setScanOpen(false);
    const value = raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    navigate(`/batch?code=${encodeURIComponent(value)}`);
  };

  return (
    <MobileShell>
      <PageHeader title="Verify Product" />

      <div className="px-5 pt-2">
        <p className="text-2xl font-display font-semibold leading-tight">Let's check if it's <span className="text-primary">authentic</span>.</p>
        <p className="text-sm text-muted-foreground mt-1">Pick how you'd like to verify.</p>
      </div>

      {/* Tabs */}
      <div className="px-5 mt-5">
        <div className="flex gap-1.5 p-1.5 bg-secondary rounded-2xl">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[13px] font-normal tracking-[0.04em] [font-family:var(--font-ui)] transition-all ${
                tab === t.id ? "bg-card text-primary shadow-soft" : "text-muted-foreground"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="px-5 mt-6">
        {tab === "photo" && (
          <div className="rounded-3xl border-2 border-dashed border-primary/30 bg-card-soft p-6 text-center">
            <div className="relative mx-auto w-40 h-52 rounded-2xl bg-secondary overflow-hidden flex items-center justify-center mb-5">
              {scanning ? (
                <>
                  <div className="absolute inset-0 bg-berry opacity-90" />
                  <ScanLine className="w-10 h-10 text-primary-foreground relative z-10 animate-pulse" />
                  <div className="absolute left-0 right-0 h-0.5 bg-primary-foreground top-1/2 shadow-glow" />
                </>
              ) : (
                <Camera className="w-10 h-10 text-muted-foreground" />
              )}
            </div>
            <p className="mb-1 text-[20px] font-normal tracking-[0.02em] text-[#1A1A2E] [font-family:var(--font-display)]">{scanning ? "Analyzing packaging…" : "Upload product photo"}</p>
            <p className="mb-5 text-[12px] font-light tracking-[0.03em] text-[#7A7A8C] [font-family:var(--font-ui)]">Front + batch code visible for best results</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setScanOpen(true)} disabled={scanning} className="flex items-center justify-center gap-2 py-3 rounded-xl bg-berry text-primary-foreground text-[14px] font-normal tracking-[0.05em] [font-family:var(--font-ui)] shadow-glow">
                <Camera className="w-4 h-4" /> Camera
              </button>
              <button onClick={runScan} disabled={scanning} className="flex items-center justify-center gap-2 py-3 rounded-xl bg-card border border-border text-[14px] font-normal tracking-[0.05em] [font-family:var(--font-ui)]">
                <Upload className="w-4 h-4" /> Gallery
              </button>
            </div>
          </div>
        )}

        {tab === "batch" && (
          <div className="rounded-3xl bg-card shadow-soft p-6">
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Batch Code</label>
            <input
              type="text"
              placeholder="e.g. M21A4"
              className="w-full mt-2 text-2xl font-display font-semibold tracking-widest bg-transparent border-b-2 border-border focus:border-primary outline-none py-2"
            />
            <p className="text-xs text-muted-foreground mt-3">Usually printed at the base of the tube or under the box flap.</p>
            <button onClick={runScan} className="w-full mt-6 py-3.5 rounded-xl bg-berry text-primary-foreground font-semibold shadow-glow">
              Check Batch
            </button>
          </div>
        )}

        {tab === "name" && (
          <div>
            <div className="rounded-2xl bg-card shadow-soft px-4 py-3 flex items-center gap-3">
              <SearchIcon className="w-5 h-5 text-muted-foreground" />
              <input className="flex-1 bg-transparent outline-none text-sm" placeholder="MAC Ruby Woo, Maybelline 04…" defaultValue="ruby" />
              <X className="w-4 h-4 text-muted-foreground" />
            </div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground mt-5 mb-2">Suggestions</p>
            <div className="space-y-2">
              {["Ruby Woo - MAC", "Ruby Kiss - Lakmé", "Ruby Velvet - Sugar"].map((s) => (
                <button key={s} onClick={runScan} className="w-full text-left px-4 py-3 rounded-xl bg-card shadow-soft text-sm font-medium">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Trust note */}
      <div className="px-5 mt-7">
        <div className="rounded-2xl bg-secondary p-4 text-xs text-primary/80">
          🔒 Photos are analyzed instantly and never shared without your permission.
        </div>
      </div>

      <BarcodeScanner open={scanOpen} onClose={() => setScanOpen(false)} onDetected={handleDetected} />
    </MobileShell>
  );
};

export default Verify;
