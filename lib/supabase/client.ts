import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/** Supabase client for use inside Client Components ("use client"). */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
