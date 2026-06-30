import { NextRequest, NextResponse } from "next/server";
import {
  fetchNoticeById,
  updateNotice,
  deleteNotice,
} from "@/lib/notices";
import { getCurrentUserFromClient, isAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const notice = await fetchNoticeById(id);
    if (!notice) {
      return NextResponse.json({ error: "Notice not found." }, { status: 404 });
    }
    return NextResponse.json({ notice });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const supabase = await createClient();
  const user = await getCurrentUserFromClient(supabase);

  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!isAdmin(user)) {
    return NextResponse.json(
      { error: "Only admins can edit notices." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const updated = await updateNotice(
      id,
      {
        title:       body.title?.trim(),
        description: body.description?.trim(),
        category:    body.category?.trim(),
        important:   typeof body.important === "boolean" ? body.important : undefined,
        expiry_date: body.expiry_date ?? undefined,
      },
      supabase
    );

    return NextResponse.json({ notice: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const supabase = await createClient();
  const user = await getCurrentUserFromClient(supabase);

  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!isAdmin(user)) {
    return NextResponse.json(
      { error: "Only admins can delete notices." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    await deleteNotice(id, supabase);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
