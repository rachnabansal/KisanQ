import { createServer } from "vite";
import { createPreview } from "../../database/preview.mjs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";

const port = Number(process.argv[2] || 5174);
const host = "127.0.0.1";
const { rpc } = await createPreview();
const server = await createServer({
  root: fileURLToPath(new URL("../", import.meta.url)),
  configFile: false,
  define: { "import.meta.env.SQL_PREVIEW": "true" },
  envDir: false,
  server: { host, port, strictPort: true, cors: false, open: false },
  plugins: [
    react(),
    tailwind(),
    {
      name: "local-synthetic-data",
      configureServer(vite) {
        vite.middlewares.use(async (req, res, next) => {
          if (req.url === "/") {
            res.writeHead(302, { Location: "/demo/" });
            res.end();
            return;
          }
          if (req.url !== "/demo-rpc") return next();
          if (
            req.method !== "POST" ||
            req.headers.origin !== "http://" + host + ":" + port ||
            req.headers["content-type"] !== "application/json"
          ) {
            res.writeHead(403);
            res.end();
            return;
          }
          res.setHeader("content-type", "application/json");
          try {
            let raw = "";
            for await (const part of req) {
              raw += part;
              if (raw.length > 4096) throw Error();
            }
            const { role, action, args } = JSON.parse(raw);
            if (!["operator", "farmer", "admin"].includes(role)) throw Error();
            const result = await rpc(role, action, args);
            res.end(JSON.stringify({ data: result }));
          } catch {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: true }));
          }
        });
      },
    },
  ],
});
await server.listen();
server.printUrls();
