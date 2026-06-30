import { NextRequest, NextResponse } from "next/server";
import { fetchNotices, createNotice } from "@/lib/notices";
import { getCurrentUserFromClient, isAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const notices = await fetchNotices();
    return NextResponse.json({ notices });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const user = await getCurrentUserFromClient(supabase);

  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  if (!isAdmin(user)) {
    return NextResponse.json(
      { error: "Only admins can publish notices." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();

    const { title, description, category, important, expiry_date } = body;

    if (!title?.trim() || !description?.trim() || !category?.trim()) {
      return NextResponse.json(
        { error: "Title, description, and category are required." },
        { status: 400 }
      );
    }

    const notice = await createNotice(
      {
        title:       title.trim(),
        description: description.trim(),
        category:    category.trim(),
        important:   Boolean(important),
        expiry_date: expiry_date || null,
      },
      supabase
    );

    return NextResponse.json({ notice }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
