"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [email, setEmail] = useState<string | null>(null);
  const [role, setRole] = useState<"admin" | "student" | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function loadUser() {
      const { data } = await supabase.auth.getUser();
      const user = data?.user ?? null;
      setEmail(user?.email ?? null);

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        setRole((profile?.role as "admin" | "student") ?? "student");
      } else {
        setRole(null);
      }
      setLoaded(true);
    }

    loadUser();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/notices");
    router.refresh();
  }

  const isAdmin = role === "admin";

  return (
    <nav className="flex gap-4 items-center">
      {isAdmin && (
        <Link href="/publish" className={pathname === "/publish" ? "active" : ""}>
          📝 Publish
        </Link>
      )}

      <Link href="/notices" className={pathname === "/notices" ? "active" : ""}>
        📄 View Notices
      </Link>

      {loaded && (
        email ? (
          <>
            <span style={{ color: "#94A3B8", fontSize: "13px" }}>
              {email} · {role}
            </span>
            <button onClick={handleSignOut} style={{ color: "#FB7185" }}>
              Sign Out
            </button>
          </>
        ) : (
          <Link href="/login">🔐 Sign In</Link>
        )
      )}
    </nav>
  );
}
