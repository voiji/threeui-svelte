import { catalogSlug } from "./catalogPresentation.js";
import type { ReadyShader, ReadyShaderCategory } from "./catalog/data.js";

export type AppRoute =
  | { page: "browse"; canonicalPath: string; browseCategory?: ReadyShaderCategory; browseTag?: string; legacy?: boolean }
  | { page: "installation"; canonicalPath: string; legacy?: boolean }
  | { page: "shader"; shader: ReadyShader; variantId: string | undefined; canonicalPath: string; legacy?: boolean }
  | { page: "not-found"; canonicalPath: string };

export const STATIC_ROUTE_PATHS = {
  browse: "/browse",
  installation: "/installation",
};

export const TAG_ROUTE_PREFIX = "/browse/tag";

export function categoryRouteSegment(category: string): string {
  return category
    .toLowerCase()
    .replace(/\.js\b/g, "-js")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** The tags that get a browse page: the tags of visible entries (entries that are not a variant of another). */
export function browseTagsOf(catalog: readonly ReadyShader[]): string[] {
  return [...new Set(catalog.filter((shader) => !shader.variantOf).flatMap((shader) => shader.tags ?? []))];
}

export function tagRouteSegment(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/\.js\b/g, "-js")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function browseCategoryRoutePath(category: string): string {
  return `/${categoryRouteSegment(category)}`;
}

export function browseTagRoutePath(tag: string): string {
  return `${TAG_ROUTE_PREFIX}/${tagRouteSegment(tag)}`;
}

export function shaderRoutePath(shader: ReadyShader, variantId?: string): string {
  const category = categoryRouteSegment(shader.category);
  const slug = catalogSlug(shader);
  return variantId
    ? `/${category}/${encodeURIComponent(slug)}/${encodeURIComponent(variantId)}`
    : `/${category}/${encodeURIComponent(slug)}`;
}

function decodePathSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return "";
  }
}

function normalizedPathname(pathname: string): string {
  const withLeadingSlash = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return withLeadingSlash.length > 1 ? withLeadingSlash.replace(/\/+$/, "") : withLeadingSlash;
}

/* ids that shipped publicly before a rename: the old URL still resolves, and the
   canonical path the app replaces it with carries the current id */
export const RENAMED_SHADER_IDS: Readonly<Record<string, string>> = {
  "uploading-button": "thinking-button",
  "isometric-charging-dock": "isometric-illustration",
  "gradient-collection": "gallery-heading",
};

export const RENAMED_SHADER_VARIANTS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "isometric-illustration": {
    dock: "search",
  },
};

/* Catalog records can move without making their previously published detail URLs
   disappear. The current category always remains canonical. */
export const LEGACY_SHADER_CATEGORY_SEGMENTS: Readonly<Record<string, string>> = {
  "volta-atelier-hero": "sections",
  "ascii-page-transition-hero": "hero",
  "orrery-hero": "hero",
  "trochil-hero": "hero",
  "cortexa-hero": "hero",
  "cathode-hero": "backgrounds",
  "cadence-hero": "landing-pages",
  "betawise-landing-page": "hero",
  "betawise-hero": "hero",
  "axonis-landing-page": "hero",
  "mira-solvang-landing-page": "landing-pages",
  "tidecrest-hero": "hero",
  "nocturne-hero": "hero",
  "meridian-landing-page": "landing-pages",
  "tideform-hero": "hero",
  "emberline-hero": "hero",
};

function findShader(catalog: readonly ReadyShader[], id: string): ReadyShader | undefined {
  const currentId = RENAMED_SHADER_IDS[id] ?? id;
  return catalog.find((shader) => shader.id === currentId)
    ?? catalog.find((shader) => catalogSlug(shader) === currentId);
}

function resolveShaderSelection(
  catalog: readonly ReadyShader[],
  requestedShader: ReadyShader,
  requestedVariantId: string | undefined,
): Extract<AppRoute, { page: "shader" }> | null {
  const shader = requestedShader.variantOf
    ? findShader(catalog, requestedShader.variantOf)
    : requestedShader;
  if (!shader || shader.variantOf) return null;

  const requestedVariant = RENAMED_SHADER_VARIANTS[shader.id]?.[requestedVariantId ?? ""]
    ?? RENAMED_SHADER_IDS[requestedVariantId ?? ""]
    ?? requestedVariantId;
  const variantId = requestedShader.variantOf
    ? requestedShader.variantAliases?.[requestedVariant] ?? requestedShader.id
    : requestedVariant;
  if (variantId && !shader.variants?.some((variant) => variant.id === variantId)) return null;

  return {
    page: "shader",
    shader,
    variantId,
    canonicalPath: shaderRoutePath(shader, variantId),
  };
}

function staticRoute(page: keyof typeof STATIC_ROUTE_PATHS): Extract<AppRoute, { page: "browse" | "installation" }> {
  return { page, canonicalPath: STATIC_ROUTE_PATHS[page] };
}

function resolveLegacyRoute(searchParams: URLSearchParams, catalog: readonly ReadyShader[]): Extract<AppRoute, { page: "browse" | "installation" | "shader" }> | null {
  const page = searchParams.get("page");
  if (page === "browse" || page === "installation") {
    return staticRoute(page);
  }

  const requestedId = searchParams.get("shader");
  if (!requestedId) return staticRoute("browse");
  const requestedShader = findShader(catalog, requestedId);
  if (!requestedShader) return null;
  return resolveShaderSelection(catalog, requestedShader, searchParams.get("variant") ?? undefined);
}

export function resolveAppRoute(locationLike: { pathname?: string; search?: string }, catalog: readonly ReadyShader[]): AppRoute {
  const pathname = normalizedPathname(locationLike.pathname || "/");
  const searchParams = new URLSearchParams(locationLike.search || "");
  const hasLegacyRoute = searchParams.has("page") || searchParams.has("shader") || searchParams.has("variant");

  if (hasLegacyRoute && (pathname === "/" || pathname === STATIC_ROUTE_PATHS.browse)) {
    const legacyRoute = resolveLegacyRoute(searchParams, catalog);
    if (legacyRoute) return { ...legacyRoute, legacy: true };
  }

  if (pathname === "/" || pathname === STATIC_ROUTE_PATHS.browse) {
    return { ...staticRoute("browse"), legacy: pathname === "/" };
  }
  if (pathname === STATIC_ROUTE_PATHS.installation) return staticRoute("installation");

  const segments = pathname.slice(1).split("/").map(decodePathSegment);
  if (segments.length === 1) {
    const browseCategory = catalog.find((shader) => categoryRouteSegment(shader.category) === segments[0])?.category;
    if (browseCategory) {
      return {
        page: "browse",
        browseCategory,
        canonicalPath: browseCategoryRoutePath(browseCategory),
      };
    }
  }
  if (segments.length === 3 && `/${segments[0]}/${segments[1]}` === TAG_ROUTE_PREFIX) {
    const browseTag = browseTagsOf(catalog).find((tag) => tagRouteSegment(tag) === segments[2]);
    if (browseTag) {
      return {
        page: "browse",
        browseTag,
        canonicalPath: browseTagRoutePath(browseTag),
      };
    }
    return { page: "not-found", canonicalPath: pathname };
  }
  if (segments.length !== 2 && segments.length !== 3) {
    return { page: "not-found", canonicalPath: pathname };
  }

  const requestedShader = findShader(catalog, segments[1]);
  const usesGroupedVariantAlias = segments.length === 3
    && requestedShader?.variantOf
    && requestedShader.variantAliases?.[segments[2]];
  const usesLegacyVariantOrder = segments.length === 3
    && !usesGroupedVariantAlias
    && (!requestedShader || requestedShader.variantOf);
  const legacyRequestedShader = usesLegacyVariantOrder ? findShader(catalog, segments[2]) : undefined;
  const resolvedRequestedShader = usesLegacyVariantOrder ? legacyRequestedShader : requestedShader;
  if (!resolvedRequestedShader) return { page: "not-found", canonicalPath: pathname };

  const selection = resolveShaderSelection(
    catalog,
    resolvedRequestedShader,
    segments.length === 3 ? (usesLegacyVariantOrder ? segments[1] : segments[2]) : undefined,
  );
  if (!selection) return { page: "not-found", canonicalPath: pathname };

  const expectedCategory = categoryRouteSegment(selection.shader.category);
  const usesLegacyCategory = LEGACY_SHADER_CATEGORY_SEGMENTS[selection.shader.id] === segments[0];
  if (segments[0] !== expectedCategory && !usesLegacyCategory) {
    return { page: "not-found", canonicalPath: pathname };
  }

  const usesLegacyShaderSlug = segments[1] !== catalogSlug(selection.shader);
  const usesRenamedVariant = segments.length === 3
    && !usesLegacyVariantOrder
    && segments[2] !== selection.variantId;
  return usesLegacyCategory || usesLegacyVariantOrder || usesGroupedVariantAlias || usesLegacyShaderSlug || usesRenamedVariant
    ? { ...selection, legacy: true }
    : selection;
}
