import { withAuth } from "next-auth/middleware";

// Only checks that a valid JWT cookie exists. Revoked sessions are caught by the jwt callback in
// lib/auth/auth.ts (within RECHECK_MS), which clears the cookie, after which this redirects to /login.

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - robots.txt, sitemap.xml, llms.txt
     * - .well-known (AI catalog and discovery)
     * - assets (public assets)
     * - static files with extensions
     * - / (landing page)
     */
    "/((?!api|_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt|\\.well-known|assets|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|json|txt|xml)$|$).*)",
  ],
};
