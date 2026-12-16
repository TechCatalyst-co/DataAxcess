// Writes apps/web/dist/_redirects so each Netlify site proxies /api/* and /data.php to its own
// Render API. Set API_PROXY_URL per site (e.g. https://dataaxcess-staging.onrender.com).
// _redirects rules run before netlify.toml rules, so this precedes the SPA fallback.
import { writeFileSync } from "node:fs";

const target = (process.env.API_PROXY_URL ?? "").trim().replace(/\/+$/, "");
if (!/^https:\/\/[^\s/]+$/.test(target)) {
  console.error("API_PROXY_URL must be set to the API origin, e.g. https://dataaxcess.onrender.com");
  process.exit(1);
}
// /data.php is the legacy sales-validator endpoint (POST user, pass, vin).
writeFileSync(
  "apps/web/dist/_redirects",
  `/api/*  ${target}/api/:splat  200!\n/data.php  ${target}/data.php  200!\n`,
);
console.log(`Proxying /api/* and /data.php to ${target}`);
