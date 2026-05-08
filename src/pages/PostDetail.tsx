import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Heart, Loader2, Send } from "lucide-react";
import MobileShell from "@/components/MobileShell";
import PageHeader from "@/components/PageHeader";
import { useAuth } from "@/contexts/AuthContext";
import { addComment, CommunityPost, fetchComments, fetchPost, PostComment, toggleLike } from "@/lib/community";
import { toast } from "sonner";

const chip = (v: string) =>
  v === "real" ? "bg-verdict-real-soft text-verdict-real" : v === "fake" ? "bg-verdict-fake-soft text-verdict-fake" : "bg-verdict-suspect-soft text-verdict-suspect";

const PostDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState<CommunityPost | null>(null);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [posting, setPosting] = useState(false);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    const [p, c] = await Promise.all([fetchPost(id), fetchComments(id)]);
    setPost(p);
    setComments(c);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [id]);

  const onLike = async () => {
    if (!user) return toast.error("Sign in to like");
    if (!post) return;
    setPost({ ...post, liked_by_me: !post.liked_by_me, like_count: post.like_count + (post.liked_by_me ? -1 : 1) });
    const { error } = await toggleLike(post.id, post.liked_by_me);
    if (error) toast.error(error);
  };

  const submitComment = async () => {
    if (!user) return toast.error("Sign in to comment");
    if (newComment.trim().length < 1 || !id) return;
    setPosting(true);
    const { error } = await addComment(id, newComment.trim().slice(0, 500));
    setPosting(false);
    if (error) return toast.error(error);
    setNewComment("");
    const c = await fetchComments(id);
    setComments(c);
    if (post) setPost({ ...post, comment_count: c.length });
  };

  return (
    <MobileShell hideNav>
      <PageHeader title="Post" />
      {loading && <div className="flex justify-center py-12"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>}
      {!loading && !post && <div className="px-5 py-10 text-center text-sm text-muted-foreground">Post not found.</div>}
      {post && (
        <>
          <article className="mx-5 mt-3 rounded-2xl bg-card shadow-card p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-berry text-primary-foreground flex items-center justify-center font-semibold">
                {(post.author?.display_name || "A")[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">{post.author?.display_name || "Anonymous"}</p>
                <p className="text-[11px] text-muted-foreground">{new Date(post.created_at).toLocaleString()}</p>
              </div>
              <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-full ${chip(post.verdict)}`}>{post.verdict}</span>
            </div>
            {(post.brand || post.product_name) && (
              <p className="mt-3 text-xs text-muted-foreground">{[post.brand, post.product_name].filter(Boolean).join(" · ")}</p>
            )}
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap">{post.body}</p>
            <div className="mt-4 flex items-center gap-4 text-xs">
              <button onClick={onLike} className="inline-flex items-center gap-1.5">
                <Heart className={`w-4 h-4 ${post.liked_by_me ? "fill-verdict-fake text-verdict-fake" : ""}`} /> {post.like_count}
              </button>
              <span className="text-muted-foreground">{post.comment_count} comments</span>
            </div>
          </article>

          <section className="mx-5 mt-5 space-y-3 pb-32">
            <h3 className="text-sm font-display font-semibold">Comments</h3>
            {comments.length === 0 && <p className="text-xs text-muted-foreground">Be the first to comment.</p>}
            {comments.map((c) => (
              <div key={c.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary text-primary flex items-center justify-center font-semibold text-xs shrink-0">
                  {(c.author?.display_name || "A")[0]?.toUpperCase()}
                </div>
                <div className="flex-1 bg-card rounded-2xl shadow-soft px-3 py-2">
                  <p className="text-xs font-semibold">{c.author?.display_name || "Anonymous"}</p>
                  <p className="text-sm mt-0.5 whitespace-pre-wrap">{c.body}</p>
                </div>
              </div>
            ))}
          </section>

          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] p-3 bg-background/95 backdrop-blur border-t border-border/60">
            {user ? (
              <div className="flex items-center gap-2">
                <input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment…"
                  className="flex-1 px-4 py-3 rounded-full bg-card shadow-soft text-sm outline-none"
                  onKeyDown={(e) => e.key === "Enter" && submitComment()}
                />
                <button onClick={submitComment} disabled={posting} className="w-11 h-11 rounded-full bg-berry text-primary-foreground flex items-center justify-center shadow-glow disabled:opacity-60">
                  {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </div>
            ) : (
              <Link to="/auth" className="block text-center py-3 rounded-full bg-berry text-primary-foreground font-semibold shadow-glow">
                Sign in to comment
              </Link>
            )}
          </div>
        </>
      )}
    </MobileShell>
  );
};

export default PostDetail;
