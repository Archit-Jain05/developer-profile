import { supabase, isSupabaseConfigured } from "./supabase.js";

const COLUMNS = "id, title, slug, excerpt, cover_url, tags, published_at";

/** Published posts, newest first. Resolves to [] when there is nothing to show. */
export async function fetchPosts() {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("posts")
    .select(COLUMNS)
    .eq("published", true)
    .order("published_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/** One published post by its address, or null. */
export async function fetchPost(slug) {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase
    .from("posts")
    .select(`${COLUMNS}, body`)
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export const formatPostDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
