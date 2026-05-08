import { Search as SearchIcon, X, Filter } from "lucide-react";
import { Link } from "react-router-dom";
import MobileShell from "@/components/MobileShell";
import PageHeader from "@/components/PageHeader";
import productImg from "@/assets/lipstick-product.jpg";

const results = [
  { name: "Ruby Woo", brand: "MAC", price: "₹2,100", verdict: "fake", score: 38 },
  { name: "Rouge Allure 99", brand: "Chanel", price: "₹3,650", verdict: "suspect", score: 64 },
  { name: "Velvet Matte 04", brand: "Maybelline", price: "₹599", verdict: "real", score: 94 },
  { name: "Color Riche 350", brand: "L'Oréal", price: "₹950", verdict: "real", score: 88 },
];

const chip = (v: string) => v === "real" ? "bg-verdict-real-soft text-verdict-real" : v === "fake" ? "bg-verdict-fake-soft text-verdict-fake" : "bg-verdict-suspect-soft text-verdict-suspect";

const Search = () => {
  return (
    <MobileShell>
      <PageHeader title="Search" />
      <div className="px-5">
        <div className="flex items-center gap-3 bg-card shadow-soft rounded-2xl px-4 py-3">
          <SearchIcon className="w-5 h-5 text-muted-foreground" />
          <input className="flex-1 bg-transparent text-sm outline-none" placeholder="Brand, shade, batch…" defaultValue="ruby" />
          <X className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="mt-3 flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
          <button className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-secondary text-primary text-xs font-semibold">
            <Filter className="w-3 h-3" /> Filter
          </button>
          {["Verified ✓", "Under ₹1k", "MAC", "Maybelline", "Chanel"].map((f) => (
            <button key={f} className="px-3 py-1.5 rounded-full bg-card border border-border text-xs font-medium whitespace-nowrap">{f}</button>
          ))}
        </div>
      </div>

      <div className="px-5 mt-5">
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">{results.length} results</p>
        <div className="space-y-3">
          {results.map((p) => (
            <Link key={p.name} to="/product" className="flex items-center gap-3 p-3 rounded-2xl bg-card shadow-soft">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-secondary shrink-0">
                <img src={productImg} alt={p.name} loading="lazy" className="w-full h-full object-cover" width={800} height={800} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.brand}</p>
                <p className="text-xs font-semibold text-primary mt-1">{p.price}</p>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${chip(p.verdict)}`}>{p.score}</span>
            </Link>
          ))}
        </div>
      </div>
    </MobileShell>
  );
};

export default Search;
