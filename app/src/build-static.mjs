// Static build: dist/index.html with the demo embedded, deployable to any
// static host (GitHub Pages, Cloudflare Pages, Vercel static) with no server.
import { mkdir, writeFile } from "node:fs/promises";
import { runDemo } from "./demo.mjs";
import { renderPage } from "./page.mjs";

const demo = await runDemo();
await mkdir(new URL("../dist/", import.meta.url), { recursive: true });
await writeFile(new URL("../dist/index.html", import.meta.url), renderPage(demo));
console.log("dist/index.html written, audit ok:", demo.audit.ok, "settlement:", demo.settlement.mode);
