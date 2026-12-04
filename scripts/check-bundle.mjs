import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

function fail(message) {
  console.error(`\n[check:bundle] ${message}\n`);
  process.exit(1);
}

const [dir, limitArg] = process.argv.slice(2);
if (!dir || !limitArg) {
  fail("Uso: node scripts/check-bundle.mjs <dist-dir> <limite-bytes-gzip>");
}

const limit = Number(limitArg);
if (!Number.isFinite(limit) || limit <= 0) {
  fail(`El límite debe ser un número positivo de bytes; recibí "${limitArg}".`);
}

const indexPath = join(dir, "index.html");
if (!existsSync(indexPath)) {
  fail(`No encontré ${indexPath}. Ejecuta "npm run build" antes de medir el bundle.`);
}

const html = readFileSync(indexPath, "utf8");

// La app de alumno se publica bajo /alumno/. El prefijo se toma del manifest
// para no duplicar rutas en el script; si no hay manifest, el prefijo es "/".
let base = "/";
const manifestPath = join(dir, "manifest.webmanifest");
if (existsSync(manifestPath)) {
  try {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    const scope = manifest.scope ?? manifest.start_url;
    if (typeof scope === "string" && scope.startsWith("/")) {
      base = scope.endsWith("/") ? scope : `${scope}/`;
    }
  } catch {
    // Un manifest ilegible no debe romper la medición; usamos la raíz.
  }
}

const references = new Set();
for (const match of html.matchAll(/(?:src|href)="([^"]+?\.js)(?:\?[^"]*)?"/g)) {
  references.add(match[1]);
}

// Ignoramos recursos externos (CDNs): el presupuesto es del JS propio.
const files = [...references].filter((url) => !/^(?:[a-z]+:)?\/\//i.test(url));

if (files.length === 0) {
  fail(`No encontré ningún JS inicial referenciado en ${indexPath}.`);
}

let total = 0;
const measured = [];

for (const url of files) {
  const pathname = url.split("?")[0].split("#")[0];
  const relative = pathname.startsWith(base)
    ? pathname.slice(base.length)
    : pathname.replace(/^\/+/, "");
  const filePath = join(dir, ...relative.split("/"));

  if (!existsSync(filePath)) {
    fail(
      `${indexPath} referencia ${url}, pero el archivo no existe (${filePath}). ` +
        "¿El build terminó correctamente?"
    );
  }

  const bytes = gzipSync(readFileSync(filePath)).length;
  measured.push({ url, bytes });
  total += bytes;
}

const format = (value) => value.toLocaleString("en-US");

if (total > limit) {
  const detalle = measured
    .sort((a, b) => b.bytes - a.bytes)
    .map(({ url, bytes }) => `  - ${url}: ${format(bytes)} bytes gzip`)
    .join("\n");

  fail(
    `Presupuesto de JS inicial excedido: ${format(total)} bytes gzip, ` +
      `límite ${format(limit)} (+${format(total - limit)} bytes, ` +
      `${((total / limit) * 100).toFixed(1)} %).\n` +
      `JS inicial medido:\n${detalle}\n\n` +
      "Reduce el bundle o justifica y actualiza el presupuesto en package.json."
  );
}

console.log(
  `[check:bundle] JS inicial: ${format(total)} bytes gzip (límite ${format(limit)}, ` +
    `${((total / limit) * 100).toFixed(1)} % usado).`
);
