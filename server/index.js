const http = require("http");
const { URL } = require("url");

const PORT = Number(process.env.PORT || 8787);
const AIHOT_ORIGIN = "https://aihot.virxact.com";
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": "*"
  });
  res.end(JSON.stringify(payload));
}

async function proxy(req, res) {
  const incoming = new URL(req.url, `http://${req.headers.host}`);
  if (!incoming.pathname.startsWith("/api/public/")) {
    sendJson(res, 404, { error: "not_found" });
    return;
  }

  const target = new URL(incoming.pathname + incoming.search, AIHOT_ORIGIN);
  const upstream = await fetch(target, {
    headers: {
      accept: "application/json",
      "user-agent": UA
    }
  });

  const body = await upstream.text();
  res.writeHead(upstream.status, {
    "content-type": upstream.headers.get("content-type") || "application/json; charset=utf-8",
    "cache-control": upstream.headers.get("cache-control") || "public, max-age=120",
    "access-control-allow-origin": "*"
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, OPTIONS",
      "access-control-allow-headers": "content-type"
    });
    res.end();
    return;
  }

  if (req.method !== "GET") {
    sendJson(res, 405, { error: "method_not_allowed" });
    return;
  }

  proxy(req, res).catch((error) => {
    sendJson(res, 502, { error: "proxy_failed", message: error.message });
  });
});

server.listen(PORT, () => {
  console.log(`AI Daily proxy listening on http://localhost:${PORT}`);
});
