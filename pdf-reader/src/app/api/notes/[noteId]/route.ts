import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUserId } from "@/lib/auth-utils";

export const runtime = "nodejs";

async function ensureNoteAccess(userId: string, noteId: string) {
  const note = await prisma.note.findUnique({
    where: { id: noteId },
    include: { document: { select: { userId: true } } },
  });
  return note && note.document.userId === userId ? note : null;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { noteId: string } }
) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const note = await ensureNoteAccess(userId, params.noteId);
    if (!note) return NextResponse.json({ error: "Note not found" }, { status: 404 });

    const body = await req.json();
    const title = body.title !== undefined ? String(body.title).slice(0, 200) : undefined;
    const content = body.content !== undefined ? String(body.content) : undefined;

    const updated = await prisma.note.update({
      where: { id: params.noteId },
      data: { ...(title !== undefined && { title }), ...(content !== undefined && { content }) },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH note error:", error);
    return NextResponse.json({ error: "Failed to update note" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { noteId: string } }
) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const note = await ensureNoteAccess(userId, params.noteId);
    if (!note) return NextResponse.json({ error: "Note not found" }, { status: 404 });

    await prisma.note.delete({ where: { id: params.noteId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE note error:", error);
    return NextResponse.json({ error: "Failed to delete note" }, { status: 500 });
  }
}
