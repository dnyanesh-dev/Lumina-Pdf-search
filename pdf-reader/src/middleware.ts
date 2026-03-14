import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/auth/login" },
});

export const config = {
  matcher: [
    "/",
    "/api/documents/:path*",
    "/api/notes/:path*",
    "/api/highlights/:path*",
    "/api/uploads/:path*",
  ],
};
