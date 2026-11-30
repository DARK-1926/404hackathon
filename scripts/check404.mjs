// Gate check: real routes 200, missing routes (shallow + nested) 404.
const base = process.argv[2] || "http://localhost:4040";
const cases = [["/", 200], ["/timetable", 200], ["/assets/seance.js", 200], ["/ghost", 404], ["/deep/lost/page", 404], ["/404", 404]];
let bad = 0;
for (const [p, want] of cases) {
  const r = await fetch(base + p, { redirect: "manual" });
  const ok = r.status === want; bad += !ok;
  console.log(`${ok ? "PASS" : "FAIL"}  ${r.status}  ${p}  (want ${want})`);
}
process.exit(bad ? 1 : 0);
