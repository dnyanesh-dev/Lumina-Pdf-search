// src/app/api/documents/[id]/highlights/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUserId } from "@/lib/auth-utils";

export const runtime = "nodejs";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const doc = await prisma.document.findUnique({
      where: { id: params.id, userId },
      select: { id: true },
    });
    if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const tag = searchParams.get("tag") || "";
    const page = searchParams.get("page");

    const highlights = await prisma.highlight.findMany({
      where: {
        documentId: params.id,
        ...(search && {
          OR: [
            { quote: { contains: search, mode: "insensitive" } },
            { note: { contains: search, mode: "insensitive" } },
          ],
        }),
        ...(tag && { tags: { has: tag } }),
        ...(page && { pageNumber: parseInt(page) }),
      },
      orderBy: { pageNumber: "asc" },
    });

    return NextResponse.json(highlights);
  } catch (error) {
    console.error("GET highlights error:", error);
    return NextResponse.json({ error: "Failed to fetch highlights" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = await getAuthUserId(req);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { color, quote, note, tags, pageNumber, position } = body;

    if (!quote || !position || pageNumber === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const document = await prisma.document.findUnique({
      where: { id: params.id, userId },
    });
    if (!document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const highlight = await prisma.highlight.create({
      data: {
        documentId: params.id,
        color: color || "#FFF176",
        quote,
        note: note || null,
        tags: tags || [],
        pageNumber,
        position,
      },
    });

    return NextResponse.json(highlight, { status: 201 });
  } catch (error) {
    console.error("POST highlight error:", error);
    return NextResponse.json({ error: "Failed to create highlight" }, { status: 500 });
  }
}
