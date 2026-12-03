// Replaces bklit's docs-page chrome (card frames, hero, sidebar); only the charts are kept.
import type { ReactNode } from "react";
export function ChartExampleFrame({ children }: { children?: ReactNode }) { return <>{children}</>; }
export function FeaturedChartHero({ children }: { children?: ReactNode }) { return <>{children}</>; }
export function ChartGallerySidebar() { return null; }
export type ChartGalleryAnchor = { id: string; label: string; featured?: boolean };
export const chartGalleryAnchorLabel = (t: string) => t;
export const createChartGalleryAnchorIds = (t: string[]) => t.map((x, i) => `a${i}`);
