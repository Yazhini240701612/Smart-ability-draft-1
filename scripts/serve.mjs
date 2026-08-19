import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = process.cwd();
const port = Number(process.env.PORT || 4173);

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

function resolveRequest(url) {
  const parsed = new URL(url, `http://localhost:${port}`);
  const path = parsed.pathname === "/" ? "/index.html" : parsed.pathname;
  const normalized = normalize(decodeURIComponent(path)).replace(/^(\.\.[/\\])+/, "");
  return join(root, normalized);
}

createServer(async (req, res) => {
  try {
    let filePath = resolveRequest(req.url || "/");
    let content;

    try {
      content = await readFile(filePath);
    } catch {
      filePath = join(root, "index.html");
      content = await readFile(filePath);
    }

    res.writeHead(200, {
      "content-type": mime[extname(filePath)] || "text/plain; charset=utf-8",
      "cache-control": "no-store",
    });
    res.end(content);
  } catch (error) {
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end(error instanceof Error ? error.message : "Server error");
  }
}).listen(port, () => {
  console.log(`Kalvi Kal running at http://localhost:${port}`);
});
