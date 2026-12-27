import { readFileSync, writeFileSync } from "node:fs";

const files=process.argv.slice(2);
const target=process.env.EVENTHUB_LIGHTHOUSE_URL||"https://ksmuhostel5.cc.cd/";
const isPreview=target.startsWith("http://127.0.0.1:");
if(files.length<3)throw new Error("Provide three Lighthouse JSON report paths.");
const reports=files.map(path=>JSON.parse(readFileSync(path,"utf8")));
const median=values=>{const sorted=[...values].sort((a,b)=>a-b);return sorted[Math.floor(sorted.length/2)];};
const metric=(id)=>reports.map(r=>r.audits?.[id]?.numericValue).filter(Number.isFinite);
const rows=[
  ["LCP", "largest-contentful-paint", "ms"],
  ["CLS", "cumulative-layout-shift", ""],
  ["FCP", "first-contentful-paint", "ms"],
  ["TBT", "total-blocking-time", "ms"],
  ["Speed Index", "speed-index", "ms"]
];
const lines=[
  isPreview ? "# EventHub pull-request mobile performance audit" : "# EventHub production mobile performance audit",
  "",
  `Target: ${target}`,
  "",
  `Three independent Lighthouse mobile navigations against ${isPreview ? "the local static pull-request preview" : "the deployed production URL"}. Values below are medians; this is lab data, not field Core Web Vitals.`,
  "",
  "| Metric | Median | Sample values |",
  "|---|---:|---|"
];
for(const [label,id,unit] of rows){
 const values=metric(id);
 lines.push(`| ${label} | ${values.length?median(values).toFixed(2)+" "+unit:"not available"} | ${values.map(v=>v.toFixed(2)).join(", ")} |`);
}
const perf=reports.map(r=>r.categories?.performance?.score);
const access=reports.map(r=>r.categories?.accessibility?.score);
lines.push("",`Performance scores: ${perf.map(v=>Math.round((v||0)*100)).join(", ")}`,`Accessibility scores: ${access.map(v=>Math.round((v||0)*100)).join(", ")}`,"");
writeFileSync("reports/performance-summary.md",lines.join("\n"));
console.log(lines.join("\n"));
