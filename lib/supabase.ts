import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

export function getSupabaseBrowserClient() {
  // Prefer Next.js's statically inlined public variables. The aliases are
  // populated from the existing SUPABASE_URL and NEXT_SUPABASE_ANON_KEY
  // Vercel settings in next.config.ts; keep legacy names as a safe fallback.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_SUPABASE_ANON_KEY;

  if (!url || !anonKey) return null;
  if (!client) client = createClient(url, anonKey);
  return client;
}
