import { getToken } from "next-auth/jwt";
import { NextRequest } from "next/server";

export async function getAuthUserId(req: NextRequest): Promise<string | null> {
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });
  return (token?.id as string) ?? null;
}
