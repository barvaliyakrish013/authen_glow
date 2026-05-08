import { supabase } from "@/integrations/supabase/client";

export type Verdict = "real" | "fake" | "suspect";

export interface PostAuthor {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
}

export interface CommunityPost {
  id: string;
  user_id: string;
  brand: string | null;
  product_name: string | null;
  verdict: Verdict;
  body: string;
  created_at: string;
  author: PostAuthor | null;
  like_count: number;
  comment_count: number;
  liked_by_me: boolean;
}

export interface PostComment {
  id: string;
  post_id: string;
  user_id: string;
  body: string;
  created_at: string;
  author: PostAuthor | null;
}

const enrichPosts = async (rows: any[]): Promise<CommunityPost[]> => {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const userIds = Array.from(new Set(rows.map((r) => r.user_id)));

  const [{ data: profiles }, { data: likes }, { data: comments }, me] = await Promise.all([
    supabase.from("profiles").select("id, display_name, avatar_url").in("id", userIds),
    supabase.from("post_likes").select("post_id, user_id").in("post_id", ids),
    supabase.from("post_comments").select("post_id").in("post_id", ids),
    supabase.auth.getUser(),
  ]);

  const myId = me.data.user?.id;
  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p as PostAuthor]));
  const likeCount = new Map<string, number>();
  const likedByMe = new Set<string>();
  (likes ?? []).forEach((l) => {
    likeCount.set(l.post_id, (likeCount.get(l.post_id) ?? 0) + 1);
    if (myId && l.user_id === myId) likedByMe.add(l.post_id);
  });
  const commentCount = new Map<string, number>();
  (comments ?? []).forEach((c) => commentCount.set(c.post_id, (commentCount.get(c.post_id) ?? 0) + 1));

  return rows.map((r) => ({
    ...r,
    author: profileMap.get(r.user_id) ?? null,
    like_count: likeCount.get(r.id) ?? 0,
    comment_count: commentCount.get(r.id) ?? 0,
    liked_by_me: likedByMe.has(r.id),
  }));
};

export const POSTS_PAGE_SIZE = 10;

export const fetchPosts = async (
  offset = 0,
  limit = POSTS_PAGE_SIZE
): Promise<CommunityPost[]> => {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) {
    console.error(error);
    return [];
  }
  return enrichPosts(data ?? []);
};

export const fetchPost = async (id: string): Promise<CommunityPost | null> => {
  const { data, error } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const [enriched] = await enrichPosts([data]);
  return enriched;
};

export const createPost = async (input: {
  brand?: string;
  product_name?: string;
  verdict: Verdict;
  body: string;
}) => {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Not signed in" };
  const { error } = await supabase.from("posts").insert({
    user_id: auth.user.id,
    brand: input.brand || null,
    product_name: input.product_name || null,
    verdict: input.verdict,
    body: input.body,
  });
  return { error: error?.message ?? null };
};

export const toggleLike = async (postId: string, currentlyLiked: boolean) => {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Not signed in" };
  if (currentlyLiked) {
    const { error } = await supabase
      .from("post_likes")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", auth.user.id);
    return { error: error?.message ?? null };
  }
  const { error } = await supabase
    .from("post_likes")
    .insert({ post_id: postId, user_id: auth.user.id });
  return { error: error?.message ?? null };
};

export const fetchComments = async (postId: string): Promise<PostComment[]> => {
  const { data, error } = await supabase
    .from("post_comments")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  if (error || !data) return [];
  const userIds = Array.from(new Set(data.map((c) => c.user_id)));
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url")
    .in("id", userIds);
  const map = new Map((profiles ?? []).map((p) => [p.id, p as PostAuthor]));
  return data.map((c) => ({ ...c, author: map.get(c.user_id) ?? null }));
};

export const addComment = async (postId: string, body: string) => {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Not signed in" };
  const { error } = await supabase
    .from("post_comments")
    .insert({ post_id: postId, user_id: auth.user.id, body });
  return { error: error?.message ?? null };
};
