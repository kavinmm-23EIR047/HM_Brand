import net from "node:net";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const backendDir = path.join(rootDir, "backend");
const backendPort = Number(process.env.BACKEND_PORT || 5000);
const isWindows = process.platform === "win32";
const npmCmd = isWindows ? "npm.cmd" : "npm";

function isPortListening(port) {
  return new Promise((resolve) => {
    const hosts = ["127.0.0.1", "::1"];
    let index = 0;

    const tryNext = () => {
      if (index >= hosts.length) {
        resolve(false);
        return;
      }
      const host = hosts[index++];
      const socket = net.createConnection({ port, host });
      socket.setTimeout(600);
      socket.once("connect", () => {
        socket.destroy();
        resolve(true);
      });
      socket.once("timeout", () => {
        socket.destroy();
        tryNext();
      });
      socket.once("error", () => {
        socket.destroy();
        tryNext();
      });
    };

    tryNext();
  });
}

function killTree(child) {
  if (!child || child.killed || !child.pid) return;
  if (isWindows) {
    spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
      windowsHide: true,
    });
  } else {
    child.kill("SIGTERM");
  }
}

async function main() {
  const children = [];
  let shuttingDown = false;

  const shutdown = (code = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    for (const child of children) {
      killTree(child);
    }
    process.exit(code);
  };

  process.on("SIGINT", () => shutdown(0));
  process.on("SIGTERM", () => shutdown(0));

  const backendUp = await isPortListening(backendPort);
  if (backendUp) {
    console.log(`[backend] Already listening on port ${backendPort}; reusing existing server.`);
  } else {
    console.log(`[backend] Starting Express API server on port ${backendPort}...`);
    const backend = spawn(npmCmd, ["run", "dev"], {
      cwd: backendDir,
      stdio: "inherit",
      shell: isWindows,
    });
    children.push(backend);
    backend.on("exit", (code) => {
      if (!shuttingDown && code && code !== 0) {
        console.error(`[backend] Exited with code ${code}`);
      }
    });
  }

  const nextBin = path.join(rootDir, "node_modules", "next", "dist", "bin", "next");
  const extraArgs = process.argv.slice(2);
  const frontend = spawn(process.execPath, [nextBin, "dev", ...extraArgs], {
    cwd: rootDir,
    stdio: "inherit",
  });
  children.push(frontend);

  frontend.on("exit", (code) => {
    shutdown(code ?? 0);
  });
}

main().catch((err) => {
  console.error("Failed to start dev servers:", err);
  process.exit(1);
});
