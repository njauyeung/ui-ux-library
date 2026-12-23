# UI/UX Library

A catalogue of UI elements, charts and fonts to pick from for new builds. Every element on the page runs live.

**Live:** https://njauyeung.github.io/ui-ux-library/

## What's in it

| Source | What | Count | Licence |
|---|---|---|---|
| [Kokonut UI](https://kokonutui.com) | AI, cards, inputs, buttons, text, backgrounds, navigation, feedback, media | 121 components | MIT |
| [Bklit UI](https://bklit.com/charts) | Charts: area, bar, candlestick, choropleth, composed, funnel, gantt, gauge, heatmap, line, profit/loss, live line, pie, radar, radial, ring, scatter, sankey, sparkline, sunburst | 240 examples | MIT (charts only; Bklit Studio is not included) |
| [theecommguy](https://www.instagram.com/reel/Dg_YniKNg2k/) | Transitions: toggle squash, hold to confirm, magnetic button, tab pill glide, skeleton handoff, button to progress, origin-aware menu, search expand | 8 | Rebuilt from the reel's descriptions in plain HTML/CSS/JS |
| [Fontshare](https://www.fontshare.com) | Satoshi, Switzer, Supreme, Gambetta (variable) | 4 fonts | ITF Free Font License, self-hosted for this site |

On the page: one search bar. Type to search, or pick a tag (My picks, a category, Charts then a chart type, Fonts). Each card links to its original and copies its install command (charts copy their example code); expand shows it large, and charts also show their code.

## Files

- `index.html`: the whole site in one file (built from `app/`).
- `library.json`: every element as data: id, source, category, chart type, title, description, link to the original, install command, and for charts the example code. This is the file to read when pulling an element into another project.
- `transitions/`: one standalone HTML file per transition (no dependencies). Copy the file, or its CSS and script, into any page. These are the files behind the library's transition cards, which open the list and sit under the **Transitions** tag. There is no separate Transitions page; transitions are part of the library.
- `buckets.json`: saved groups of element ids. `picks` is what the **My picks** tag shows on the live site. To change it, edit the ids here (or ask Claude to).
- `app/`: source of the page (Vite + React + Tailwind).

## Using an element in a project

Kokonut components and Bklit charts are shadcn registry items:

```bash
npx shadcn@latest add @kokonutui/spending-ring
npx shadcn@latest add @bklit/bar-chart
```

For a chart, the `code` field in `library.json` holds the exact example to paste after installing its chart type.

## Rebuilding the page

1. Clone the sources next to each other: `kokonut-labs/kokonutui` and `bklit/bklit-ui` (default paths in `app/vite.config.ts`, `app/src/bklit.tsx` and `app/src/index.css` are `/home/claude/src/...`).
2. In `bklit-ui`: `pnpm install --filter "web..." --ignore-scripts`, then run `app/patch-bklit.sh <path-to-bklit-ui>`.
3. In `app/`: `python3 gen-kokonut.py <path-to-kokonutui> .` to regenerate the Kokonut demos, copy the four variable `.woff2` files (from the Fontshare downloads) into `app/src/fonts/`, then `npm install --legacy-peer-deps && npx vite build`.
4. Copy `app/dist/index.html` to the repo root.

To change a transition, edit `app/gen-transitions.py`, then run `python3 app/gen-transitions.py transitions` from the repo root (it rewrites `transitions/*.html` and `app/src/transitions.json`) and rebuild.

Credit: components by Kokonut UI (Dorian Baffier) and charts by Bklit UI, both MIT. Fonts by Indian Type Foundry via Fontshare.
