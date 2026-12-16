import Fastify from "fastify";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { connectDb, mongoose } from "./db/index.js";
import { registerSessionPlugin } from "./plugins/session.js";
import { registerAuthRoutes, requireRole } from "./routes/auth.js";
import { registerInvoiceRoutes } from "./routes/invoices.js";
import { registerUsersRoutes } from "./routes/users.js";
import { registerSalesApiRoutes } from "./routes/sales-api.js";

const isProduction = process.env.NODE_ENV === "production";
const allowedWebOrigins = new Set(
  (process.env.WEB_ORIGIN ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

const app = Fastify({
  logger: true,
  trustProxy: process.env.TRUST_PROXY === "true",
});

await app.register(helmet);
await app.register(cors, {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    return callback(null, allowedWebOrigins.has(origin) ? origin : false);
  },
  credentials: true,
  methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
});
await app.register(cookie, { hook: "onRequest" });
await app.register(rateLimit, { max: 100, timeWindow: "1 minute" });
await app.register(rateLimit, { global: false });

registerSessionPlugin(app);
await app.register(registerAuthRoutes);
await app.register(registerInvoiceRoutes);
await app.register(registerUsersRoutes);
await app.register(registerSalesApiRoutes);

app.get("/health", async () => ({ ok: true }));
app.get("/api/admin/check", { preHandler: requireRole("admin") }, async (request) => ({ ok: true, user: request.authUser }));
await connectDb();
app.addHook("onClose", async () => { await mongoose.disconnect(); });

const port = Number(process.env.PORT ?? 3000);
await app.listen({ port, host: "0.0.0.0" });

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, async () => {
    app.log.info({ signal }, "Shutting down");
    await app.close();
    process.exit(0);
  });
}
