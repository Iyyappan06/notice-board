import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient as createServerSupabase } from "@/lib/supabase/server";

/**
 * Two roles for the notice board:
 *  - "admin"   can publish, edit, and delete notices (staff / notice authors)
 *  - "student" can only view notices and use the AI search assistant
 */
export const ROLES = ["admin", "student"] as const;
export type Role = (typeof ROLES)[number];

export interface CurrentUser {
  id: string;
  email: string | null;
  role: Role;
}

/**
 * Reads the logged-in user (from the request's auth cookie) and their role
 * from the `profiles` table. Returns null if no one is logged in.
 *
 * Use this in Route Handlers / Server Components — never trust a role sent
 * from the client.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createServerSupabase();
  return getCurrentUserFromClient(supabase);
}

export async function getCurrentUserFromClient(
  supabase: SupabaseClient
): Promise<CurrentUser | null> {
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData?.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  return {
    id: authData.user.id,
    email: authData.user.email ?? null,
    role: (profile?.role as Role) ?? "student",
  };
}

export function isAdmin(user: CurrentUser | null): boolean {
  return user?.role === "admin";
}
