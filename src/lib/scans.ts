import { supabase } from "@/integrations/supabase/client";

export type Verdict = "real" | "fake" | "suspect";
export type ScanType = "image" | "batch";

export interface ScanInput {
  product_name: string;
  brand?: string | null;
  scan_type: ScanType;
  verdict: Verdict;
  trust_score: number;
  confidence?: number | null;
  batch_code?: string | null;
  image_url?: string | null;
  metadata?: Record<string, unknown> | null;
}

export interface Scan extends ScanInput {
  id: string;
  user_id: string;
  created_at: string;
}

const GUEST_KEY = "authenglow.guestScans";

export const saveScan = async (input: ScanInput): Promise<Scan | null> => {
  const { data: auth } = await supabase.auth.getUser();
  if (auth.user) {
    const row = { ...input, user_id: auth.user.id, metadata: (input.metadata ?? {}) as never };
    const { data, error } = await supabase
      .from("scans")
      .insert(row)
      .select()
      .single();
    if (error) {
      console.error("saveScan error", error);
      return null;
    }
    return data as Scan;
  }
  // guest mode → localStorage
  const guest: Scan = {
    ...input,
    id: crypto.randomUUID(),
    user_id: "guest",
    created_at: new Date().toISOString(),
  };
  const list = getGuestScans();
  list.unshift(guest);
  localStorage.setItem(GUEST_KEY, JSON.stringify(list.slice(0, 50)));
  return guest;
};

export const getGuestScans = (): Scan[] => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_KEY) || "[]");
  } catch {
    return [];
  }
};

export const clearGuestScans = () => localStorage.removeItem(GUEST_KEY);

export const fetchHistory = async (): Promise<Scan[]> => {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return getGuestScans();
  const { data, error } = await supabase
    .from("scans")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    console.error(error);
    return [];
  }
  return (data as Scan[]) ?? [];
};

export const deleteScan = async (id: string) => {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    const list = getGuestScans().filter((s) => s.id !== id);
    localStorage.setItem(GUEST_KEY, JSON.stringify(list));
    return;
  }
  await supabase.from("scans").delete().eq("id", id);
};

// Migrate guest scans to user account on login
export const migrateGuestScans = async () => {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;
  const guest = getGuestScans();
  if (!guest.length) return;
  const rows = guest.map(({ id: _id, user_id: _u, created_at: _c, ...rest }) => ({
    ...rest,
    user_id: auth.user!.id,
    metadata: (rest.metadata ?? {}) as never,
  }));
  const { error } = await supabase.from("scans").insert(rows);
  if (!error) clearGuestScans();
};
