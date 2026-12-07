import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const certDir = fileURLToPath(new URL("./certs/", import.meta.url));
const keyFile = `${certDir}localhost-key.pem`;
const certFile = `${certDir}localhost.pem`;
const hasCertificates = existsSync(keyFile) && existsSync(certFile);

const https = hasCertificates
  ? {
      key: readFileSync(keyFile),
      cert: readFileSync(certFile),
    }
  : undefined;

const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Content-Security-Policy": [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "script-src 'self' 'wasm-unsafe-eval'",
    "frame-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self' ws://localhost:* wss://localhost:* ws://127.0.0.1:* wss://127.0.0.1:*",
    "form-action 'none'",
    "frame-ancestors 'self'",
  ].join("; "),
};

const base = process.env.VITE_BASE || "/";

export default defineConfig({
  base,
  server: {
    https,
    host: "localhost",
    port: 5173,
    strictPort: true,
    headers: securityHeaders,
  },
  preview: {
    https,
    host: "localhost",
    port: 4173,
    strictPort: true,
    headers: securityHeaders,
  },
});
