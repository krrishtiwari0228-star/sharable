import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Keep the existing Vercel variable names. Map them to Next.js public
  // build-time variables so the browser bundle receives the Supabase config.
  // The anon/publishable key is intended for browser use; never expose a service-role key.
  env: {
    SUPABASE_URL: process.env.SUPABASE_URL,
    NEXT_SUPABASE_ANON_KEY: process.env.NEXT_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SUPABASE_URL: process.env.SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_SUPABASE_ANON_KEY,
  },
};

export default nextConfig;
