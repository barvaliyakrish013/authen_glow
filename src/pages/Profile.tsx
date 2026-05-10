import { Settings, ChevronRight, History as HistoryIcon, Heart, Flag, BookOpen, LogOut, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import MobileShell from "@/components/MobileShell";
import { useAuth } from "@/contexts/AuthContext";
import { fetchHistory, Scan } from "@/lib/scans";
import { toast } from "sonner";

const chip = (v: string) => v === "real" ? "bg-verdict-real-soft text-verdict-real" : v === "fake" ? "bg-verdict-fake-soft text-verdict-fake" : "bg-verdict-suspect-soft text-verdict-suspect";

const Profile = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [recent, setRecent] = useState<Scan[]>([]);
  const [counts, setCounts] = useState({ verified: 0, fake: 0, suspect: 0 });

  useEffect(() => {
    fetchHistory().then((all) => {
      setRecent(all.slice(0, 3));
      setCounts({
        verified: all.filter((s) => s.verdict === "real").length,
        fake: all.filter((s) => s.verdict === "fake").length,
        suspect: all.filter((s) => s.verdict === "suspect").length,
      });
    });
  }, [user]);

  const onLogout = async () => {
    await signOut();
    toast.success("Signed out");
    navigate("/");
  };

  const name = profile?.display_name || user?.email?.split("@")[0] || "Friend";
  const initial = name[0]?.toUpperCase() || "A";

  return (
    <MobileShell>
      <div className="bg-hero pt-12 pb-10 px-5 rounded-b-[2.5rem] relative">
        <button className="absolute top-5 right-5 w-10 h-10 rounded-full bg-card shadow-soft flex items-center justify-center" aria-label="Settings">
          <Settings className="w-4 h-4" />
        </button>
        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-berry text-primary-foreground flex items-center justify-center text-3xl font-display font-semibold shadow-glow select-none [webkit-user-select:none] cursor-default">
            <span className="select-none [webkit-user-select:none] cursor-default">{initial}</span>
          </div>
          <h2 className="mt-4 select-none pointer-events-none text-xl font-display font-semibold">{name}</h2>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
          <div
            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card text-primary text-xs font-semibold shadow-soft cursor-default select-none pointer-events-none outline-none"
            tabIndex={-1}
            style={{ WebkitUserSelect: "none" }}
          >
            <ShieldCheck className="w-3 h-3" /> Trusted Reporter
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2 bg-card rounded-2xl p-3 shadow-card">
          {[
            { v: String(counts.verified), l: "Verified" },
            { v: String(counts.suspect), l: "Suspect" },
            { v: String(counts.fake), l: "Fake" },
          ].map((s) => (
            <div key={s.l} className="text-center">
              <p className="font-display text-lg font-semibold">{s.v}</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{s.l}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-display font-semibold flex items-center gap-2">
            <HistoryIcon className="w-4 h-4 text-primary" /> Recent verifications
          </h3>
          <Link to="/history" className="text-xs text-primary font-semibold">See all</Link>
        </div>
        <div className="space-y-2">
          {recent.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">No scans yet.</p>
          )}
          {recent.map((h) => (
            <Link key={h.id} to="/result" className="flex items-center gap-3 p-3 rounded-2xl bg-card shadow-soft">
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center font-display font-semibold text-primary">{(h.brand ?? h.product_name)[0]}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{h.product_name}</p>
                <p className="text-xs text-muted-foreground">{h.brand ?? "—"}</p>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${chip(h.verdict)}`}>{h.trust_score}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="mx-5 mt-6 bg-card rounded-2xl shadow-soft overflow-hidden">
        {[
          { icon: HistoryIcon, label: "Scan history", to: "/history" },
          { icon: Flag, label: "Submit a report", to: "/report" },
          { icon: Heart, label: "Saved products", to: "/profile" },
          { icon: BookOpen, label: "Brand guides", to: "/profile" },
        ].map((m, i) => (
          <Link key={m.label} to={m.to} className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm ${i ? "border-t border-border/60" : ""}`}>
            <m.icon className="w-4 h-4" />
            <span className="flex-1 text-left font-medium">{m.label}</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </Link>
        ))}
        <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3.5 text-sm border-t border-border/60 text-destructive">
          <LogOut className="w-4 h-4" />
          <span className="flex-1 text-left font-medium">Log out</span>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </MobileShell>
  );
};

export default Profile;
