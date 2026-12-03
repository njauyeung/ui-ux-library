// Minimal stand-ins for the few @bklitui/studio helpers the chart examples reference.
// Bklit Studio itself is not included (separate licence).
export const studioChartHref = (..._a: unknown[]) => "#";
export const openInV0Href = (..._a: unknown[]) => "#";
export const shadcnAddItem = (name: string) => `@bklit/${name}`;
export const chartLabels: Record<string, string> = new Proxy({}, { get: (_t, k) => String(k).replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) });
export const validChartSlugs: string[] = [];
export const isChartSlug = (_s: string) => true;
export type ChartSlug = string;
