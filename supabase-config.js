
const SUPABASE_URL = "https://bfndlzfxrftrihdxazax.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_mL0M0kJxpmGFNxN2pSeN7g_9H8k4_1q";

window.blogSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
