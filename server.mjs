import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT || 4173);

export function resolvePublicPath(rawUrl, root = ROOT) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(String(rawUrl || "/").split("?")[0]);
  } catch {
    return null;
  }

  const segments = decodedPath.split("/").filter(Boolean);
  if (segments.includes("..") || segments.includes(".")) return null;

  const relativePath = segments.length ? segments.join("/") : "index.html";
  const resolvedRoot = path.resolve(root);
  const candidate = path.resolve(resolvedRoot, relativePath);
  const insideRoot = candidate === resolvedRoot || candidate.startsWith(`${resolvedRoot}${path.sep}`);
  return insideRoot ? candidate : null;
}

export function contentTypeFor(filename) {
  const extension = path.extname(filename).toLowerCase();
  return (
    {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".mjs": "text/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8",
      ".png": "image/png",
      ".svg": "image/svg+xml",
    }[extension] || "application/octet-stream"
  );
}

export function createStaticServer(root = ROOT) {
  return createServer(async (request, response) => {
    if (!request.url || !["GET", "HEAD"].includes(request.method || "GET")) {
      response.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Method Not Allowed");
      return;
    }

    const filePath = resolvePublicPath(request.url, root);
    if (!filePath) {
      response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Forbidden");
      return;
    }

    try {
      const fileStat = await stat(filePath);
      if (!fileStat.isFile()) throw new Error("Not a file");

      response.writeHead(200, {
        "Content-Type": contentTypeFor(filePath),
        "Content-Length": fileStat.size,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });

      if (request.method === "HEAD") {
        response.end();
        return;
      }

      createReadStream(filePath).pipe(response);
    } catch {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not Found");
    }
  });
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  createStaticServer().listen(PORT, HOST, () => {
    process.stdout.write(`Project Defense Friday: http://${HOST}:${PORT}\n`);
  });
}
