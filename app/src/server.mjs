// One small Node service: landing + demo API. No frontend build.
import { createServer } from "node:http";
import { runDemo } from "./demo.mjs";
import { renderPage } from "./page.mjs";

createServer(async (req, res) => {
  if (req.url === "/api/demo") {
    const d = await runDemo();
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(d));
  } else if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
  } else {
    res.writeHead(200, { "content-type": "text/html" });
    res.end(renderPage());
  }
}).listen(process.env.PORT ?? 8787, () => console.log("listening on", process.env.PORT ?? 8787));
