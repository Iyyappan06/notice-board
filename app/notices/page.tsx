"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import NoticeList from "../components/notice-list";

import AiSearchAssistant from "../components/ai-search-assistant";

import {
  Notice,
  fetchNotices,
} from "@/lib/notices";

import { createClient } from "@/lib/supabase/client";

export default function NoticesPage() {

  const router = useRouter();

  const [notices, setNotices] =
    useState<Notice[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [canManage, setCanManage] =
    useState(false);

  useEffect(() => {

    loadNotices();
    loadRole();

  }, []);

  async function loadRole() {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    const user = data?.user ?? null;
    if (!user) {
      setCanManage(false);
      return;
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    setCanManage(profile?.role === "admin");
  }

  async function loadNotices() {

    try {

      setLoading(true);

      const data =
        await fetchNotices();

      setNotices(data ?? []);

    } catch (error) {

      console.error(error);

      setNotices([]);

    } finally {

      setLoading(false);

    }

  }

  /* EDIT */

  function handleEdit(
    notice: Notice
  ) {

    router.push(`/publish/${notice.id}`);

  }

  /* DELETE */

  async function handleDelete(
    id: string
  ) {

    try {

      const res = await fetch(`/api/notices/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to delete notice.");
      }

      await loadNotices();

    } catch (error) {

      console.error(error);

      alert(
        error instanceof Error ? error.message : "Failed to delete notice."
      );

    }

  }

  return (

    <main className="min-h-screen p-10">

      <NoticeList

        notices={notices}

        loading={loading}

        onEdit={handleEdit}

        onDelete={handleDelete}

        canManage={canManage}

      />

      <AiSearchAssistant />

    </main>

  );

}
