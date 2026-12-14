import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
let html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
html = html.replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g, (tag) => {
  const href = tag.match(/href="([^"]+)"/)?.[1];
  if (!href) throw new Error("Missing CSS path");
  const css = fs.readFileSync(path.resolve(dist, href.replace(/^\.\//, "")), "utf8");
  return `<style>${css.replace(/<\/style/gi, "<\\/style")}</style>`;
});
html = html.replace(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/g, (_tag, src) => {
  const js = fs.readFileSync(path.resolve(dist, src.replace(/^\.\//, "")), "utf8");
  return `<script type="module">${js.replace(/<\/script/gi, "<\\/script")}</script>`;
});
const icon = fs.readFileSync(path.join(root, "public/favicon.svg"), "utf8");
html = html.replace(/href="(?:\.\/|\/)favicon.svg"/, `href="data:image/svg+xml;base64,${Buffer.from(icon).toString("base64")}"`);
const notices = fs.readFileSync(path.join(root, "THIRD_PARTY_NOTICES.md"), "utf8");
html = html.replace("<head>", `<head>\n<!-- Собраться. Bundled React application.\n${notices.replace(/--/g, "- -")}\n-->`);
if (/<script[^>]+src=|<link[^>]+rel="stylesheet"/.test(html)) throw new Error("External app assets remain");
const destination = path.join(root, "sobratsya.html");
fs.writeFileSync(destination, html);
console.log(`Standalone HTML: ${destination} (${Buffer.byteLength(html)} bytes)`);
