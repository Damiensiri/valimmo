export const SUPABASE_URL = "https://feparjvieierpnzqwjir.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_uz9kC32o4kB6ybNLQm-OwA_Kuoxaxi2";

export const isSupabaseConfigured =
  !SUPABASE_URL.includes("VOTRE-PROJET") &&
  !SUPABASE_ANON_KEY.includes("VOTRE_CLE");
