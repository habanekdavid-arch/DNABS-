import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isAdminRoute = createRouteMatcher(["/admin", "/admin/leads(.*)", "/admin/objednavky(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isAdminRoute(req)) {
    await auth.protect();
  }
});

/* Clerk beží len v administrácii. Keby bežal všade, každého nového
   návštevníka by najprv presmeroval na svoju adresu (clerk.accounts.dev)
   a späť: pomalšie načítanie a stratené návštevy z reklamy. */
export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
