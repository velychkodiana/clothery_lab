#!/usr/bin/env bash
# Usage: ./perf/lighthouse.sh <url> <label>
#   ./perf/lighthouse.sh http://localhost:5173 local
#   ./perf/lighthouse.sh https://clothery.pages.dev cloudflare
# Needs Node and Chrome. Writes HTML + JSON reports to perf/results/.
set -euo pipefail
URL="${1:?url}"; LABEL="${2:?label}"
OUT="$(dirname "$0")/results"; mkdir -p "$OUT"
for run in 1 2 3; do
  npx --yes lighthouse "$URL" --quiet --chrome-flags="--headless=new" \
    --only-categories=performance,accessibility,best-practices,seo \
    --output=json --output=html --output-path="$OUT/$LABEL-$run"
done
node -e '
const fs=require("fs"),dir=process.argv[1],label=process.argv[2];
const rows=[1,2,3].map(i=>JSON.parse(fs.readFileSync(`${dir}/${label}-${i}.report.json`)));
const med=a=>a.sort((x,y)=>x-y)[1];
const sc=k=>med(rows.map(r=>Math.round(r.categories[k].score*100)));
const m=k=>med(rows.map(r=>r.audits[k].numericValue));
console.log(`${label} (median of 3)`);
console.log(`Performance ${sc("performance")}  Accessibility ${sc("accessibility")}  Best practices ${sc("best-practices")}  SEO ${sc("seo")}`);
console.log(`FCP ${(m("first-contentful-paint")/1000).toFixed(2)} s  LCP ${(m("largest-contentful-paint")/1000).toFixed(2)} s  TBT ${Math.round(m("total-blocking-time"))} ms  CLS ${m("cumulative-layout-shift").toFixed(3)}`);
' "$OUT" "$LABEL"
