import { shaderRoutePath, STATIC_ROUTE_PATHS, type AppRoute } from "./routes.js";
import { browseRouteContent, browseRouteFaqs, isIndexableBrowseTag, type BrowseFaq } from "./browseTaxonomy.js";
import { resolvePublicMediaUrl, type MediaOptions } from "./mediaUrls.js";
import type { ReadyShader, ReadyShaderCategory } from "./catalog/data.js";

export type RouteSeo = {
  title: string;
  description: string;
  canonical: string;
  image: string;
  robots: string;
  structuredData: Record<string, unknown> | undefined;
};

export const SITE_NAME = "threeui-svelte";
/** The link preview of every page without its own thumbnail. The site itself serves it, from static/. */
export const SITE_IMAGE = "/threeui-svelte-preview.jpg";
export const SITE_TITLE = "Three.js Components & Interactive Shaders";
export const SITE_DESCRIPTION = "Browse high-quality Three.js hero components, 3D shaders, prompts, and templates with customizable variants. Framework-agnostic. Copy, paste, and ship.";

const CATEGORY_DESCRIPTORS: Readonly<Partial<Record<ReadyShaderCategory, string>>> = {
  "Landing Pages": "Landing Page",
  Hero: "Three.js Template",
  "Three.js": "Three.js Component",
  "Motion Design": "Motion Design",
  Sections: "Web Section",
  Backgrounds: "WebGL Background",
  Buttons: "Animated Button",
  "Text Animation": "Text Animation",
  "UI Elements": "UI Component",
  CSS: "CSS Effect",
};

function compactText(value: string, maxLength: number): string {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= maxLength) return text;
  const clipped = text.slice(0, maxLength - 1);
  const lastSpace = clipped.lastIndexOf(" ");
  const end = lastSpace > maxLength * 0.7 ? lastSpace : clipped.length;
  return `${clipped.slice(0, end).trim()}…`;
}

// 52 characters is the room that the shorter " | ThreeUI" suffix of the React site left for a title.
function brandedTitle(primary: string): string {
  return `${compactText(primary, 52)} | ${SITE_NAME}`;
}

// origin may carry a base path (https://example.test/threeui-svelte). A path with a leading "/"
// would replace that base path, so the join removes the leading "/" first.
function absoluteUrl(origin: string, path: string): string {
  return new URL(path.replace(/^\/+/, ""), `${origin.replace(/\/+$/, "")}/`).href;
}

function absoluteMediaUrl(origin: string, path: string, mediaOptions: MediaOptions | undefined): string {
  return absoluteUrl(origin, resolvePublicMediaUrl(path, mediaOptions));
}

function catalogItems(catalog: readonly ReadyShader[], origin: string) {
  return catalog.flatMap((shader) => {
    const variants = shader.variants?.length ? shader.variants : [undefined];
    return variants.map((variant) => ({
      "@type": "ListItem",
      position: 0,
      name: variant ? `${shader.label} — ${variant.label}` : shader.label,
      url: absoluteUrl(origin, shaderRoutePath(shader, variant?.id)),
    }));
  }).map((item, index) => ({ ...item, position: index + 1 }));
}

function faqPage(faqs: readonly BrowseFaq[], name: string, url: string) {
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    name,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildRouteSeo(
  route: AppRoute,
  origin: string,
  catalog: readonly ReadyShader[] = [],
  mediaOptions?: MediaOptions,
): RouteSeo {
  const defaultImage = absoluteUrl(origin, SITE_IMAGE);
  const nonIndexableBrowseTag = route.page === "browse"
    && Boolean(route.browseTag)
    && !isIndexableBrowseTag(route.browseTag);
  const indexable = route.page !== "not-found"
    && !nonIndexableBrowseTag;
  let title = brandedTitle(SITE_TITLE);
  let description = SITE_DESCRIPTION;
  let canonicalPath = route.canonicalPath;
  let image = defaultImage;
  let structuredData: Record<string, unknown> | undefined;

  if (route.page === "installation") {
    title = brandedTitle("Install ThreeUI for Svelte");
    description = "Install @voiji/threeui-svelte, check the requirements, and copy a usage example.";
    structuredData = {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: "Install ThreeUI for Svelte",
      description,
      url: absoluteUrl(origin, canonicalPath),
      about: { "@type": "SoftwareApplication", name: SITE_NAME, applicationCategory: "DeveloperApplication" },
    };
  } else if (route.page === "shader") {
    const { shader } = route;
    const variant = shader.variants?.find((item) => item.id === route.variantId);
    const descriptor = CATEGORY_DESCRIPTORS[shader.category] ?? "Interactive Component";
    const primary = variant
      ? `${variant.label} ${descriptor} — ${shader.label}`
      : `${shader.label} ${descriptor}`;
    title = brandedTitle(primary);
    description = compactText(variant?.description ?? shader.description, 160);
    image = absoluteMediaUrl(origin, variant?.thumbnail ?? shader.thumbnail, mediaOptions);
    structuredData = {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      name: variant ? `${shader.label} — ${variant.label}` : shader.label,
      description,
      url: absoluteUrl(origin, canonicalPath),
      image,
      codeRepository: "https://github.com/voiji/threeui-svelte",
      programmingLanguage: ["TypeScript", "JavaScript", "GLSL"],
      runtimePlatform: shader.runtime,
      isPartOf: {
        "@type": "CollectionPage",
        name: SITE_NAME,
        url: absoluteUrl(origin, STATIC_ROUTE_PATHS.browse),
      },
      ...(variant ? { isBasedOn: absoluteUrl(origin, shaderRoutePath(shader)) } : {}),
    };
  } else if (route.page === "not-found") {
    title = brandedTitle("Page Not Found");
    description = "The requested threeui-svelte page could not be found. Browse the complete component collection instead.";
  } else {
    const browseCatalog = route.browseCategory
      ? catalog.filter((shader) => shader.category === route.browseCategory)
      : route.browseTag
        ? catalog.filter((shader) => shader.tags?.includes(route.browseTag ?? ""))
        : catalog;
    const items = catalogItems(browseCatalog, origin);
    const browseContent = browseRouteContent(route, items.length);
    const browseFaqs = browseRouteFaqs(route);
    const browseUrl = absoluteUrl(origin, canonicalPath);
    title = brandedTitle(browseContent.title);
    description = browseContent.description;
    structuredData = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: browseContent.heading,
      description,
      url: browseUrl,
      hasPart: [
        { "@type": "TechArticle", name: "Installation", url: absoluteUrl(origin, STATIC_ROUTE_PATHS.installation) },
        ...(browseFaqs.length > 0
          ? [faqPage(browseFaqs, `Frequently asked questions about ${browseContent.heading}`, browseUrl)]
          : []),
      ],
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: items.length,
        itemListElement: items,
      },
    };
  }

  return {
    title,
    description,
    canonical: absoluteUrl(origin, canonicalPath),
    image,
    robots: indexable
      ? "index, follow, max-image-preview:large"
      : nonIndexableBrowseTag
        ? "noindex, follow"
        : "noindex, nofollow",
    structuredData,
  };
}
