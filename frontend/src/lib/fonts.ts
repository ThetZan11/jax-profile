export type SiteFont = {
  name: string;
  label: string;
  weights: number[];
  headingWeight: number;
  fallback: "sans-serif" | "serif";
};

const TEXT_WEIGHTS = [400, 500, 600, 700];

export const SITE_FONTS: SiteFont[] = [
  { name: "Anton", label: "Anton", weights: [400], headingWeight: 400, fallback: "sans-serif" },
  { name: "Mona Sans", label: "Mona Sans (GitHub)", weights: TEXT_WEIGHTS, headingWeight: 700, fallback: "sans-serif" },
  { name: "Baloo 2", label: "Baloo 2", weights: TEXT_WEIGHTS, headingWeight: 700, fallback: "sans-serif" },
  { name: "Bebas Neue", label: "Bebas Neue", weights: [400], headingWeight: 400, fallback: "sans-serif" },
  { name: "Inter", label: "Inter", weights: TEXT_WEIGHTS, headingWeight: 700, fallback: "sans-serif" },
  { name: "Lora", label: "Lora", weights: TEXT_WEIGHTS, headingWeight: 700, fallback: "serif" },
  { name: "Montserrat", label: "Montserrat", weights: TEXT_WEIGHTS, headingWeight: 700, fallback: "sans-serif" },
  { name: "Oswald", label: "Oswald", weights: TEXT_WEIGHTS, headingWeight: 600, fallback: "sans-serif" },
  { name: "Playfair Display", label: "Playfair Display", weights: TEXT_WEIGHTS, headingWeight: 700, fallback: "serif" },
  { name: "Poppins", label: "Poppins", weights: TEXT_WEIGHTS, headingWeight: 700, fallback: "sans-serif" },
  { name: "Roboto", label: "Roboto", weights: TEXT_WEIGHTS, headingWeight: 700, fallback: "sans-serif" },
  { name: "Space Grotesk", label: "Space Grotesk", weights: TEXT_WEIGHTS, headingWeight: 700, fallback: "sans-serif" },
];

export const DEFAULT_HEADING_FONT = "Anton";
export const DEFAULT_BODY_FONT = "Mona Sans";

export function resolveFont(name: string | null | undefined, fallbackName: string): SiteFont {
  const found =
    SITE_FONTS.find((font) => font.name === name) ??
    SITE_FONTS.find((font) => font.name === fallbackName);
  if (!found) return SITE_FONTS[0];
  return found;
}

export function fontStack(font: SiteFont): string {
  return `"${font.name}", ui-${font.fallback === "serif" ? "serif" : "sans-serif"}, ${font.fallback}`;
}

export function fontsHref(fonts: SiteFont[]): string {
  const unique = [...new Map(fonts.map((font) => [font.name, font])).values()];
  const families = unique.map((font) => {
    const family = font.name.replace(/ /g, "+");
    return font.weights.length > 1
      ? `family=${family}:wght@${font.weights.join(";")}`
      : `family=${family}`;
  });
  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
}

export function fontVariablesCss(heading: SiteFont, body: SiteFont): string {
  return `:root{--site-font-heading:${fontStack(heading)};--site-font-body:${fontStack(body)};--site-heading-weight:${heading.headingWeight};}`;
}
