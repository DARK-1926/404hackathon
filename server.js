// Local server for Port of 404. Serves /public and answers every missing path
// (shallow or nested) with 404.html and a real HTTP 404 status. No dependencies.
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "public"), PORT = process.env.PORT || 4040;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json" };

function send(res, file, status) {
  res.writeHead(status, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
  fs.createReadStream(file).pipe(res);
}
http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { p = "/__bad__"; }
  const tries = [p, p + ".html", path.join(p, "index.html")];
  for (const t of tries) {
    const f = path.join(ROOT, path.normalize(t));
    if (f.startsWith(ROOT) && !f.endsWith("404.html") && fs.existsSync(f) && fs.statSync(f).isFile()) return send(res, f, 200);
  }
  send(res, path.join(ROOT, "404.html"), 404);
}).listen(PORT, () => console.log(`Port of 404 on http://localhost:${PORT}`));
