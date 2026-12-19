// WCAG contrast helpers, used to keep brand-colored icons readable in both themes.
const channel = (value: number) => {
  const c = value / 255;
  return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
};

function luminance(hex: string) {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map(c => c + c).join("") : value;
  const r = parseInt(full.slice(0, 2), 16), g = parseInt(full.slice(2, 4), 16), b = parseInt(full.slice(4, 6), 16);
  return .2126 * channel(r) + .7152 * channel(g) + .0722 * channel(b);
}

export function contrastRatio(a: string, b: string) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + .05) / (Math.min(la, lb) + .05);
}

/** Returns the brand color only if it has at least 3:1 contrast on the tile; otherwise undefined (CSS falls back to ink). */
export function readableBrand(brand: string, background: string) {
  return contrastRatio(brand, background) >= 3 ? brand : undefined;
}
