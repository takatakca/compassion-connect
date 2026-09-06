/**
 * Routes whose first viewport is a dark, full-bleed photographic hero.
 * The fixed SiteHeader renders transparent over these and the root layout
 * adds no top offset; every other route gets a header-height offset.
 */
export const HERO_ROUTES = new Set<string>([
  "/",
  "/for-fathers",
  "/how-we-help",
  "/community",
  "/events",
  "/housing",
  "/ventures",
  "/humanitarian/cuba",
  "/get-involved",
  "/get-help",
]);

export function isHeroRoute(pathname: string) {
  return HERO_ROUTES.has(pathname.replace(/\/+$/, "") || "/");
}
