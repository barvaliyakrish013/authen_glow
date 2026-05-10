import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MessageCircle, Plus, Loader2, Users, ShieldCheck, TrendingUp, X } from "lucide-react";
import MobileShell from "@/components/MobileShell";
import PageHeader from "@/components/PageHeader";
import { useAuth } from "@/contexts/AuthContext";
import { CommunityPost, createPost, fetchPosts, POSTS_PAGE_SIZE, toggleLike, Verdict } from "@/lib/community";
import { toast } from "sonner";

const chip = (v: string) =>
  v === "real" ? "bg-verdict-real-soft text-verdict-real" : v === "fake" ? "bg-verdict-fake-soft text-verdict-fake" : "bg-verdict-suspect-soft text-verdict-suspect";

const Community = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    const first = await fetchPosts(0, POSTS_PAGE_SIZE);
    setPosts(first);
    setHasMore(first.length === POSTS_PAGE_SIZE);
    setLoading(false);
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingMore || loading || !hasMore) return;
    setLoadingMore(true);
    const next = await fetchPosts(posts.length, POSTS_PAGE_SIZE);
    setPosts((prev) => {
      const seen = new Set(prev.map((p) => p.id));
      return [...prev, ...next.filter((p) => !seen.has(p.id))];
    });
    setHasMore(next.length === POSTS_PAGE_SIZE);
    setLoadingMore(false);
  }, [posts.length, loadingMore, loading, hasMore]);

  useEffect(() => {
    reload();
  }, [user, reload]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "300px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [loadMore]);

  const onLike = async (p: CommunityPost) => {
    if (!user) return toast.error("Sign in to like posts");
    // optimistic
    setPosts((prev) =>
      prev.map((x) =>
        x.id === p.id
          ? { ...x, liked_by_me: !x.liked_by_me, like_count: x.like_count + (x.liked_by_me ? -1 : 1) }
          : x
      )
    );
    const { error } = await toggleLike(p.id, p.liked_by_me);
    if (error) {
      toast.error(error);
      reload();
    }
  };

  return (
    <MobileShell>
      <PageHeader title="Community" />

      <div className="px-5 mt-2 grid grid-cols-3 gap-3">
        {[
          { icon: Users, label: `${posts.length}`, sub: "Posts" },
          { icon: ShieldCheck, label: `${posts.filter((p) => p.verdict === "fake").length}`, sub: "Fake alerts" },
          { icon: TrendingUp, label: `${posts.reduce((s, p) => s + p.like_count, 0)}`, sub: "Likes" },
        ].map((s) => (
          <div key={s.sub} className="rounded-2xl bg-card shadow-soft p-3 text-center">
            <s.icon className="w-4 h-4 mx-auto text-primary" />
            <p className="font-display font-semibold mt-1">{s.label}</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="px-5 mt-6 flex items-center justify-between">
        <h3 className="text-base font-display font-semibold">Latest from the community</h3>
        {user ? (
          <button onClick={() => setComposerOpen(true)} className="inline-flex items-center gap-1 text-xs font-semibold text-primary-foreground bg-berry rounded-full px-3 py-1.5 shadow-glow cursor-pointer select-none [webkit-user-select:none]">
            <span className="cursor-pointer select-none [webkit-user-select:none]"><Plus className="w-3 h-3" /></span>
            <span className="cursor-pointer select-none [webkit-user-select:none]">Post</span>
          </button>
        ) : (
          <Link to="/auth" className="text-xs font-semibold text-primary">Join to post →</Link>
        )}
      </div>

      <div className="px-5 mt-3 space-y-3 pb-4">
        {loading && (
          <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
        )}
        {!loading && posts.length === 0 && (
          <div className="text-center py-10 text-sm text-muted-foreground">
            No posts yet. {user ? "Be the first ✨" : <Link to="/auth" className="text-primary font-semibold">Join the community →</Link>}
          </div>
        )}
        {posts.map((p) => {
          const name = p.author?.display_name || "Anonymous";
          return (
            <article key={p.id} className="rounded-2xl bg-card shadow-soft p-4">
              <Link to={`/community/${p.id}`} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-berry text-primary-foreground flex items-center justify-center font-semibold text-sm">
                  {name[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">{name}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {p.brand || "—"}{p.product_name ? ` · ${p.product_name}` : ""}
                  </p>
                </div>
                <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-full ${chip(p.verdict)}`}>{p.verdict}</span>
              </Link>
              <Link to={`/community/${p.id}`} className="block">
                <p className="text-sm mt-3 text-foreground/90 leading-relaxed line-clamp-4">{p.body}</p>
              </Link>
              <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                <button onClick={() => onLike(p)} className="inline-flex items-center gap-1.5">
                  <Heart className={`w-4 h-4 ${p.liked_by_me ? "fill-verdict-fake text-verdict-fake" : ""}`} /> {p.like_count}
                </button>
                <Link to={`/community/${p.id}`} className="inline-flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4" /> {p.comment_count}
                </Link>
              </div>
            </article>
          );
        })}
        {!loading && posts.length > 0 && (
          <div ref={sentinelRef} className="py-6 flex justify-center">
            {loadingMore ? (
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            ) : hasMore ? (
              <button onClick={loadMore} className="text-xs font-semibold text-primary px-4 py-2 rounded-full bg-card shadow-soft">
                Load more
              </button>
            ) : (
              <p className="text-xs text-muted-foreground">You're all caught up ✨</p>
            )}
          </div>
        )}
      </div>

      {composerOpen && user && (
        <Composer
          onClose={() => setComposerOpen(false)}
          onPosted={() => {
            setComposerOpen(false);
            reload();
          }}
        />
      )}
    </MobileShell>
  );
};

const Composer = ({ onClose, onPosted }: { onClose: () => void; onPosted: () => void }) => {
  const [brand, setBrand] = useState("");
  const [product, setProduct] = useState("");
  const [verdict, setVerdict] = useState<Verdict>("real");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (body.trim().length < 5) return toast.error("Add a few more words");
    setSubmitting(true);
    const { error } = await createPost({ brand, product_name: product, verdict, body: body.trim().slice(0, 1000) });
    setSubmitting(false);
    if (error) return toast.error(error);
    toast.success("Posted ✨");
    onPosted();
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/70 backdrop-blur flex items-end justify-center">
      <div className="w-full max-w-[440px] bg-card rounded-t-3xl shadow-card p-5 pb-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-semibold">Share with community</h3>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-3">
          <input value={brand} onChange={(e) => setBrand(e.target.value.slice(0, 60))} placeholder="Brand (optional)" className="w-full px-4 py-3 rounded-2xl bg-secondary text-sm outline-none" />
          <input value={product} onChange={(e) => setProduct(e.target.value.slice(0, 80))} placeholder="Product (optional)" className="w-full px-4 py-3 rounded-2xl bg-secondary text-sm outline-none" />
          <div className="flex gap-2">
            {(["real", "suspect", "fake"] as Verdict[]).map((v) => (
              <button key={v} onClick={() => setVerdict(v)} className={`flex-1 py-2 rounded-2xl text-xs font-semibold uppercase tracking-wider ${verdict === v ? chip(v) : "bg-secondary text-muted-foreground"}`}>{v}</button>
            ))}
          </div>
          <textarea value={body} onChange={(e) => setBody(e.target.value.slice(0, 1000))} rows={5} placeholder="Tell your story…" className="w-full px-4 py-3 rounded-2xl bg-secondary text-sm outline-none resize-none" />
          <p className="text-[10px] text-muted-foreground text-right">{body.length}/1000</p>
          <button onClick={submit} disabled={submitting} className="w-full py-3.5 rounded-2xl bg-berry text-primary-foreground font-semibold shadow-glow flex items-center justify-center gap-2 disabled:opacity-60">
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />} Publish
          </button>
        </div>
      </div>
    </div>
  );
};

export default Community;
