import { Hash, ChevronRight, ShieldCheck, AlertTriangle, XCircle, Sparkles, RotateCcw, ScanLine } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import MobileShell from "@/components/MobileShell";
import PageHeader from "@/components/PageHeader";
import BarcodeScanner from "@/components/BarcodeScanner";
import { toast } from "@/hooks/use-toast";

type Brand = "chanel" | "mac" | "maybelline" | "lakme";

const brands: { id: Brand; name: string; pattern: string; example: string }[] = [
  { id: "chanel", name: "Chanel", pattern: "M{YY}{M}{P}", example: "M24A1" },
  { id: "mac", name: "MAC", pattern: "{P}{M}{Y}", example: "A41" },
  { id: "maybelline", name: "Maybelline", pattern: "{Y}{JJJ}{P}", example: "42071A" },
  { id: "lakme", name: "Lakmé", pattern: "{DD}{MM}{YY}", example: "120524" },
];

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface Decoded {
  status: "real" | "suspect" | "fake";
  year?: string;
  month?: string;
  plant?: string;
  ageMonths?: number;
  message: string;
  tips: string[];
}

const decode = (code: string, brand: Brand): Decoded | null => {
  const c = code.trim().toUpperCase();
  if (!c) return null;
  const now = new Date();
  const curYear = now.getFullYear();

  if (brand === "chanel") {
    const m = c.match(/^M(\d{2})([A-L])(\d{1,2})$/);
    if (!m) return { status: "fake", message: "Invalid Chanel format. Should be M{YY}{Month A-L}{Plant}.", tips: ["Genuine Chanel codes start with M.", "Letter A–L maps to Jan–Dec."] };
    const year = 2000 + parseInt(m[1]);
    const monthIdx = m[2].charCodeAt(0) - 65;
    const ageMonths = (curYear - year) * 12 + (now.getMonth() - monthIdx);
    const status = ageMonths > 36 ? "suspect" : "real";
    return {
      status,
      year: String(year),
      month: monthNames[monthIdx],
      plant: m[3],
      ageMonths,
      message: status === "real" ? "Valid Chanel batch convention." : "Format valid, but product is over 3 years old.",
      tips: ["Embossed under the cap base.", "Should match Nykaa/Sephora invoice batch."],
    };
  }
  if (brand === "mac") {
    const m = c.match(/^([A-Z])([1-9A-C])(\d)$/);
    if (!m) return { status: "fake", message: "Invalid MAC format. Should be 3 chars: Plant + Month + Year digit.", tips: ["MAC codes are 3 characters.", "Stamped on tube base."] };
    const monthIdx = "123456789ABC".indexOf(m[2]);
    const yearDigit = parseInt(m[3]);
    const year = 2020 + yearDigit > curYear ? 2010 + yearDigit : 2020 + yearDigit;
    return { status: "real", year: String(year), month: monthNames[monthIdx], plant: m[1], message: "Valid MAC batch convention.", tips: ["Plant letter must be A–Z.", "Faded prints often signal fakes."] };
  }
  if (brand === "maybelline") {
    const m = c.match(/^(\d)(\d{3})([A-Z])$/);
    if (!m) return { status: "fake", message: "Invalid Maybelline format. Should be Year + Day-of-year + Plant letter.", tips: ["6 chars total, ends in a letter.", "Printed at the tube base."] };
    const yearDigit = parseInt(m[1]);
    const year = 2020 + yearDigit;
    const doy = parseInt(m[2]);
    if (doy < 1 || doy > 366) return { status: "fake", message: "Day-of-year must be 001–366.", tips: [] };
    const date = new Date(year, 0, doy);
    return { status: "real", year: String(year), month: monthNames[date.getMonth()], plant: m[3], message: "Valid Maybelline batch convention.", tips: ["Day 071 = Mar 12.", "Cross-check seller invoice."] };
  }
  // lakme
  const m = c.match(/^(\d{2})(\d{2})(\d{2})$/);
  if (!m) return { status: "fake", message: "Invalid Lakmé format. Should be DDMMYY.", tips: ["6 digits, pure numeric.", "Manufacture date directly readable."] };
  const dd = parseInt(m[1]); const mm = parseInt(m[2]); const yy = 2000 + parseInt(m[3]);
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return { status: "fake", message: "Date out of range.", tips: [] };
  return { status: "real", year: String(yy), month: monthNames[mm - 1], plant: String(dd).padStart(2, "0"), message: "Valid Lakmé batch convention.", tips: ["Format is manufacture date.", "Shelf life typically 30 months."] };
};

const Batch = () => {
  const [brand, setBrand] = useState<Brand>("chanel");
  const [code, setCode] = useState("M24A1");
  const [scanOpen, setScanOpen] = useState(false);
  const [params] = useSearchParams();

  useEffect(() => {
    const q = params.get("code");
    if (!q) return;
    const value = q.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    const detected = brands.find((b) => decode(value, b.id)?.status !== "fake");
    if (detected) setBrand(detected.id);
    setCode(value);
  }, [params]);
  const decoded = useMemo(() => decode(code, brand), [code, brand]);
  const example = brands.find((b) => b.id === brand)!.example;

  const verdictTone =
    decoded?.status === "real"
      ? { bg: "bg-verdict-real-soft", text: "text-verdict-real", icon: ShieldCheck, label: "Authentic format" }
      : decoded?.status === "suspect"
        ? { bg: "bg-verdict-suspect-soft", text: "text-verdict-suspect", icon: AlertTriangle, label: "Looks suspect" }
        : { bg: "bg-verdict-fake-soft", text: "text-verdict-fake", icon: XCircle, label: "Invalid batch" };

  const Icon = verdictTone.icon;

  const handleDetected = useCallback((raw: string) => {
    setScanOpen(false);
    // QR may carry a URL with ?batch= or ?code=, or JSON; extract the relevant code.
    let value = raw;
    try {
      if (/^https?:\/\//i.test(raw)) {
        const url = new URL(raw);
        value = url.searchParams.get("batch") || url.searchParams.get("code") || url.pathname.split("/").pop() || raw;
      } else if (raw.startsWith("{")) {
        const j = JSON.parse(raw);
        value = j.batch || j.code || raw;
      }
    } catch {
      /* fall through */
    }
    value = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);

    // Auto-detect brand by trying each pattern
    const detected = brands.find((b) => decode(value, b.id)?.status !== "fake");
    if (detected) setBrand(detected.id);
    setCode(value);

    toast({
      title: detected ? `Detected ${detected.name} batch` : "Code captured",
      description: detected ? `${value} auto-filled and decoded.` : `${value} — pick a brand to decode.`,
    });
  }, []);

  return (
    <MobileShell>
      <PageHeader title="Batch Code Checker" />
      <div className="px-5">
        <p className="text-2xl font-display font-semibold leading-tight">Decode the batch.</p>
        <p className="text-sm text-muted-foreground mt-1">Scan the barcode or QR — or pick a brand and type it in.</p>
      </div>

      {/* Scan CTA */}
      <button
        onClick={() => setScanOpen(true)}
        className="mx-5 mt-5 w-[calc(100%-2.5rem)] flex items-center gap-3 px-5 py-4 rounded-2xl bg-card border border-border shadow-soft active:scale-[0.99] transition-transform"
      >
        <span className="w-11 h-11 rounded-xl bg-berry text-primary-foreground flex items-center justify-center shadow-glow">
          <ScanLine className="w-5 h-5" />
        </span>
        <span className="flex-1 text-left">
          <span className="block text-sm font-semibold">Scan with camera</span>
          <span className="block text-[11px] text-muted-foreground">Auto-detects brand from barcode or QR</span>
        </span>
        <ChevronRight className="w-4 h-4 text-muted-foreground" />
      </button>

      {/* Brand selector */}
      <div className="px-5 mt-5">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-5 px-5 pb-1">
          {brands.map((b) => (
            <button
              key={b.id}
              onClick={() => { setBrand(b.id); setCode(b.example); }}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                brand === b.id ? "bg-berry text-primary-foreground border-transparent shadow-glow" : "bg-card text-foreground border-border"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* Input card */}
      <div className="mx-5 mt-5 rounded-3xl bg-berry text-primary-foreground p-6 shadow-verdict">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-widest opacity-80">
          <span className="flex items-center gap-2"><Hash className="w-3 h-3" /> Batch Code</span>
          <button onClick={() => setCode(example)} className="flex items-center gap-1 opacity-80 hover:opacity-100">
            <RotateCcw className="w-3 h-3" /> Example
          </button>
        </div>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 10))}
          maxLength={10}
          className="w-full mt-3 bg-transparent text-3xl font-display font-semibold tracking-[0.3em] outline-none placeholder:text-primary-foreground/40 caret-primary-foreground"
          placeholder={example}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
        />
        <p className="text-[11px] opacity-70 mt-1">Pattern: <span className="font-mono">{brands.find((b) => b.id === brand)!.pattern}</span></p>

        {decoded && decoded.status !== "fake" && (
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <Box label="Year" value={decoded.year ?? "—"} />
            <Box label="Month" value={decoded.month ?? "—"} />
            <Box label="Plant" value={decoded.plant ?? "—"} />
          </div>
        )}
      </div>

      {/* Verdict */}
      {decoded && (
        <div className="mx-5 mt-5 bg-card rounded-2xl p-5 shadow-soft">
          <div className="flex items-center gap-3">
            <span className={`w-10 h-10 rounded-full ${verdictTone.bg} ${verdictTone.text} flex items-center justify-center`}>
              <Icon className="w-5 h-5" />
            </span>
            <div className="flex-1">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Verdict</p>
              <p className={`font-display text-lg font-semibold ${verdictTone.text}`}>{verdictTone.label}</p>
            </div>
            {typeof decoded.ageMonths === "number" && decoded.status !== "fake" && (
              <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-secondary text-primary">
                {decoded.ageMonths < 1 ? "Fresh" : `${decoded.ageMonths} mo old`}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-3">{decoded.message}</p>

          {decoded.tips.length > 0 && (
            <ul className="mt-4 space-y-2">
              {decoded.tips.map((t) => (
                <li key={t} className="flex items-start gap-2 text-xs text-foreground/80">
                  <Sparkles className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" /> {t}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <Link
        to="/result"
        className="mx-5 mt-5 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-berry text-primary-foreground font-semibold shadow-glow"
      >
        Run full verification <ChevronRight className="w-4 h-4" />
      </Link>

      <div className="mx-5 mt-5 mb-4 rounded-2xl bg-secondary p-4 text-xs text-primary/80">
        🔒 Decoding is on-device. We never store your batch unless you submit a report.
      </div>

      <BarcodeScanner open={scanOpen} onClose={() => setScanOpen(false)} onDetected={handleDetected} />
    </MobileShell>
  );
};

const Box = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-2xl bg-primary-foreground/10 backdrop-blur p-3">
    <p className="text-[10px] uppercase tracking-widest opacity-75">{label}</p>
    <p className="font-display text-base font-semibold mt-0.5">{value}</p>
  </div>
);

export default Batch;
