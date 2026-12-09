// Arranca API + PWA con tu MongoDB local, abre un túnel HTTPS y genera el QR.
// Uso: doble clic en iniciar-demo.cmd (en la raíz del proyecto).
const path = require("path");
const fs = require("fs");
const { spawn, execFileSync } = require("child_process");

const API = path.resolve(__dirname, "..");
require("dotenv").config({ path: path.join(API, ".env") });

const PORT = process.env.PORT || "3000";
const children = [];
const stop = (message, code = 1) => {
  if (message) console.error("\n" + message);
  children.forEach((child) => child.kill());
  process.exit(code);
};
process.on("SIGINT", () => stop("Demo cerrada.", 0));

const findTunnel = () => {
  const options = [
    "cloudflared",
    path.join(process.env.LOCALAPPDATA || "", "cloudflared", "cloudflared.exe"),
    "C:\\Program Files (x86)\\cloudflared\\cloudflared.exe",
    "C:\\Program Files\\cloudflared\\cloudflared.exe"
  ];
  return options.find((file) => {
    try { execFileSync(file, ["--version"], { stdio: "ignore" }); return true; } catch { return false; }
  });
};

const isUp = async (url) => {
  try { return (await fetch(url, { signal: AbortSignal.timeout(5000) })).ok; } catch { return false; }
};
const waitFor = async (url, seconds) => {
  for (let i = 0; i < seconds; i += 1) {
    if (await isUp(url)) return true;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
};

// Abre el túnel y devuelve su dirección; si se cierra antes, devuelve el registro.
const openTunnel = (tunnel) => new Promise((resolve) => {
  const proc = spawn(tunnel, ["tunnel", "--no-autoupdate", "--url", `http://localhost:${PORT}`]);
  let log = "";
  let found = false;
  const timer = setTimeout(() => { proc.kill(); resolve({ log }); }, 60000);
  proc.on("exit", (code) => {
    clearTimeout(timer);
    if (found) stop(`El túnel se cerró (código ${code}). Vuelve a abrir iniciar-demo.cmd.\n${log.slice(-1500)}`);
    else resolve({ log });
  });
  const read = (chunk) => {
    log = (log + chunk).slice(-6000);
    const match = !found && log.match(/https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/);
    if (match) {
      found = true;
      clearTimeout(timer);
      children.push(proc);
      resolve({ url: match[0] });
    }
  };
  proc.stdout.on("data", read);
  proc.stderr.on("data", read);
});

const run = async () => {
  if (!process.env.OPENROUTER_API_KEY) {
    console.warn("AVISO: falta OPENROUTER_API_KEY en software/services/api/.env; Louz no podrá responder.");
  }
  if (!fs.existsSync(path.resolve(API, "../../apps/learning-kids/dist/index.html"))) {
    stop("Falta compilar la app: en software/apps/learning-kids ejecuta npm.cmd run build");
  }
  const tunnel = findTunnel();
  if (!tunnel) stop("Falta el túnel. Descarga cloudflared-windows-amd64.exe de github.com/cloudflare/cloudflared/releases y guárdalo como %LOCALAPPDATA%\\cloudflared\\cloudflared.exe");
  // Si la API ya está abierta en otra ventana, se reutiliza; si no, se arranca aquí.
  if (await isUp(`http://localhost:${PORT}/api/health`)) {
    console.log(`Usando la API que ya está abierta en el puerto ${PORT}. No cierres esa ventana.`);
  } else {
    // Modo producción: en internet, registrarse como docente exige el código.
    const server = spawn(process.execPath, ["server.js"], {
      cwd: API, stdio: "inherit", env: { ...process.env, NODE_ENV: "production" }
    });
    children.push(server);
    server.on("exit", () => stop("La API se cerró. Revisa que MongoDB esté encendido."));
    if (!(await waitFor(`http://localhost:${PORT}/api/health`, 40))) stop("La API no arrancó.");
  }

  // El servicio gratuito a veces limita (429) o falla un momento: se reintenta solo.
  let url = null;
  for (let attempt = 1; !url; attempt += 1) {
    const result = await openTunnel(tunnel);
    if (result.url) { url = result.url; break; }
    if (attempt >= 8) stop("No se pudo abrir el túnel después de varios intentos:\n" + result.log.slice(-800));
    const wait = result.log.includes("429") ? 60 : 15;
    console.log(`El túnel no abrió (${result.log.includes("429") ? "Cloudflare pidió esperar" : "falla momentánea"}). Reintento ${attempt + 1} de 8 en ${wait} segundos...`);
    await new Promise((resolve) => setTimeout(resolve, wait * 1000));
  }

  execFileSync(process.execPath, [path.join(__dirname, "qr.js"), url], { stdio: "inherit" });
  console.log(`\nAPP:     ${url}\nCONSOLA: ${url}/consola/\n\nNO cierres esta ventana: si la cierras, la dirección y el QR cambian.\n`);
};

run().catch((error) => stop(error.message));
