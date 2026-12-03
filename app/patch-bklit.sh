#!/usr/bin/env bash
# Prepares a fresh clone of bklit/bklit-ui for this gallery build.
set -euo pipefail
B="${1:-/home/claude/src/bklit-ui}"
F="$B/apps/web/components/charts/chart-examples.tsx"
# 1. export the registry of every example
grep -q "export { chartExamplesRegistry }" "$F" || echo 'export { chartExamplesRegistry };' >> "$F"
# 2. replace a CommonJS require with an import (it breaks in the browser build)
if ! grep -q "ReactDOMForPortal" "$F"; then
  sed -i 's/const { createPortal } = require("react-dom") as typeof import("react-dom");/const { createPortal } = ReactDOMForPortal;/' "$F"
  sed -i '1a import * as ReactDOMForPortal from "react-dom";' "$F"
fi
# 3. bundle the world map data instead of fetching it at runtime
W="$B/apps/web/components/docs"
[ -f "$W/world-countries.json" ] || curl -sL -o "$W/world-countries.json" https://raw.githubusercontent.com/subyfly/topojson/refs/heads/master/world-countries.json
python3 - "$W/use-world-data.tsx" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
s = s.replace("""      const response = await fetch(WORLD_DATA_URL);
      const topology = (await response.json()) as WorldTopology;""", """      const topology = (await import("./world-countries.json")).default as unknown as WorldTopology;""")
open(p, "w").write(s)
PY
