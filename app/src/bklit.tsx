import { chartExamplesRegistry } from "/home/claude/src/bklit-ui/apps/web/components/charts/chart-examples";

export interface ChartItem { slug: string; chart: string; title: string; desc: string; code: string; layout: string; render: () => React.ReactNode }

const label = (s: string) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).replace(/^Profit Loss/, "Profit/Loss");
export const CHART_TYPES: [string, string][] = Object.keys(chartExamplesRegistry).map((k) => [k, label(k)]);

export const CHARTS: ChartItem[] = Object.entries(chartExamplesRegistry).flatMap(([chart, e]: [string, any]) => {
  const list = [...(e.hero ? [e.hero()] : []), ...e.factory()];
  return list.map((x: any, i: number) => ({
    slug: `${chart}--${i}`, chart, title: x.title, desc: x.description ?? "", code: x.code ?? "",
    layout: x.previewLayout ?? e.previewLayout ?? "cartesian", render: x.render,
  }));
});
