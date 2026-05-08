import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Trash2, RotateCcw, ScanLine, Filter, Loader2, Inbox } from "lucide-react";
import MobileShell from "@/components/MobileShell";
import PageHeader from "@/components/PageHeader";
import { fetchHistory, deleteScan, Scan, Verdict, ScanType } from "@/lib/scans";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const verdictChip = (v: Verdict) =>
  v === "real" ? "bg-verdict-real-soft text-verdict-real"
  : v === "fake" ? "bg-verdict-fake-soft text-verdict-fake"
  : "bg-verdict-suspect-soft text-verdict-suspect";

const History = () => {
  const { user } = useAuth();
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [verdictFilter, setVerdictFilter] = useState<Verdict | "all">("all");
  const [typeFilter, setTypeFilter] = useState<ScanType | "all">("all");
  const [sort, setSort] = useState<"recent" | "old">("recent");

  const load = async () => {
    setLoading(true);
    const data = await fetchHistory();
    setScans(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const filtered = useMemo(() => {
    let list = scans.filter((s) => {
      if (verdictFilter !== "all" && s.verdict !== verdictFilter) return false;
      if (typeFilter !== "all" && s.scan_type !== typeFilter) return false;
      if (query && !`${s.product_name} ${s.brand ?? ""}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      const da = new Date(a.created_at).getTime(); const db = new Date(b.created_at).getTime();
      return sort === "recent" ? db - da : da - db;
    });
    return list;
  }, [scans, query, verdictFilter, typeFilter, sort]);

  const onDelete = async (id: string) => {
    await deleteScan(id);
    setScans((s) => s.filter((x) => x.id !== id));
    toast.success("Removed from history");
  };

  return (
    <MobileShell>
      <PageHeader title="Scan History" />

      <div className="px-5">
        <p className="text-2xl font-display font-semibold leading-tight">Your verified trail</p>
        <p className="text-sm text-muted-foreground mt-1">
          {user ? `${scans.length} total scans` : "Sign in to save scans permanently"}
        </p>
      </div>

      {/* Search */}
      <div className="px-5 mt-5">
        <div className="flex items-center gap-2 bg-card shadow-soft rounded-2xl px-4 py-3">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search product or brand…"
            className="flex-1 bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="px-5 mt-3 flex gap-2 overflow-x-auto scrollbar-hide -mx-5 px-5 pb-1">
        <FilterChip active={verdictFilter === "all"} onClick={() => setVerdictFilter("all")} label="All verdicts" />
        <FilterChip active={verdictFilter === "real"} onClick={() => setVerdictFilter("real")} label="Real" />
        <FilterChip active={verdictFilter === "fake"} onClick={() => setVerdictFilter("fake")} label="Fake" />
        <FilterChip active={verdictFilter === "suspect"} onClick={() => setVerdictFilter("suspect")} label="Suspect" />
        <span className="w-px bg-border self-stretch mx-1" />
        <FilterChip active={typeFilter === "all"} onClick={() => setTypeFilter("all")} label="Any type" />
        <FilterChip active={typeFilter === "image"} onClick={() => setTypeFilter("image")} label="Image" />
        <FilterChip active={typeFilter === "batch"} onClick={() => setTypeFilter("batch")} label="Batch" />
      </div>

      <div className="px-5 mt-3 flex items-center justify-between">
        <button
          onClick={() => setSort(sort === "recent" ? "old" : "recent")}
          className="text-xs text-muted-foreground flex items-center gap-1.5"
        >
          <Filter className="w-3 h-3" /> {sort === "recent" ? "Most recent" : "Oldest first"}
        </button>
        <span className="text-xs text-muted-foreground">{filtered.length} shown</span>
      </div>

      {/* List */}
      <div className="px-5 mt-3 space-y-2">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState hasAny={scans.length > 0} />
        ) : (
          filtered.map((s) => (
            <div key={s.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card shadow-soft">
              <div className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center font-display font-semibold text-primary">
                {(s.brand ?? s.product_name)[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{s.product_name}</p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {s.brand ?? "—"} · {new Date(s.created_at).toLocaleDateString()} · {s.scan_type}
                </p>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${verdictChip(s.verdict)}`}>{s.trust_score}</span>
              <Link to={s.scan_type === "batch" ? `/batch?code=${s.batch_code ?? ""}` : "/verify"} className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center" aria-label="Re-check">
                <RotateCcw className="w-3.5 h-3.5 text-primary" />
              </Link>
              <button onClick={() => onDelete(s.id)} className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center" aria-label="Delete">
                <Trash2 className="w-3.5 h-3.5 text-destructive" />
              </button>
            </div>
          ))
        )}
      </div>
    </MobileShell>
  );
};

const FilterChip = ({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) => (
  <button
    onClick={onClick}
    className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
      active ? "bg-berry text-primary-foreground border-transparent shadow-glow" : "bg-card text-muted-foreground border-border"
    }`}
  >
    {label}
  </button>
);

const EmptyState = ({ hasAny }: { hasAny: boolean }) => (
  <div className="flex flex-col items-center text-center py-12">
    <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-primary mb-3">
      <Inbox className="w-6 h-6" />
    </div>
    <p className="text-sm font-semibold">{hasAny ? "No matches" : "No scans yet"}</p>
    <p className="text-xs text-muted-foreground mt-1 max-w-[24ch]">
      {hasAny ? "Try clearing filters." : "Verify your first lipstick to start your trail."}
    </p>
    <Link to="/verify" className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-berry text-primary-foreground text-sm font-semibold shadow-glow">
      <ScanLine className="w-4 h-4" /> Verify now
    </Link>
  </div>
);

export default History;
