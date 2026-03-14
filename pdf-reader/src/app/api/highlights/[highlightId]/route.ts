// src/app/api/highlights/[highlightId]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUserId } from "@/lib/auth-utils";

export const runtime = "nodejs";

async function ensureHighlightAccess(userId: string, highlightId: string) {
  const h = await prisma.highlight.findUnique({
    where: { id: highlightId },
    include: { document: { select: { userId: true } } },
  });
  return h && h.document.userId === userId;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { highlightId: string } }
) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const hasAccess = await ensureHighlightAccess(userId, params.highlightId);
    if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const { color, note, tags } = body;

    const highlight = await prisma.highlight.update({
      where: { id: params.highlightId },
      data: {
        ...(color !== undefined && { color }),
        ...(note !== undefined && { note }),
        ...(tags !== undefined && { tags }),
      },
    });

    return NextResponse.json(highlight);
  } catch (error) {
    console.error("PATCH highlight error:", error);
    return NextResponse.json({ error: "Failed to update highlight" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { highlightId: string } }
) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const hasAccess = await ensureHighlightAccess(userId, params.highlightId);
    if (!hasAccess) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await prisma.highlight.delete({ where: { id: params.highlightId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE highlight error:", error);
    return NextResponse.json({ error: "Failed to delete highlight" }, { status: 500 });
  }
}
