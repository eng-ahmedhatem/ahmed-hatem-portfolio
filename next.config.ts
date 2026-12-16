import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { NextConfig } from "next";

/**
 * Version-skew protection. The VPS deploy writes the release commit to
 * `.git-commit` before building; with a deployment id, a tab opened on an older
 * release does a full reload on its next navigation instead of failing to load
 * assets that no longer exist. Local builds have no file and keep the default.
 */
function readDeploymentId(): string | undefined {
  if (process.env.NEXT_DEPLOYMENT_ID) return process.env.NEXT_DEPLOYMENT_ID;
  try {
    const sha = readFileSync(join(process.cwd(), ".git-commit"), "utf8").trim();
    return /^[a-f0-9]{40}$/.test(sha) ? sha.slice(0, 12) : undefined;
  } catch {
    return undefined;
  }
}

const supabaseUrl = process.env.SUPABASE_URL;
const storageBucket = process.env.SUPABASE_STORAGE_BUCKET ?? "portfolio-assets";
const supabaseOrigin = supabaseUrl ? new URL(supabaseUrl) : null;
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
];

const nextConfig: NextConfig = {
  deploymentId: readDeploymentId(),
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31_536_000,
    remotePatterns: supabaseOrigin
      ? [
          {
            protocol: supabaseOrigin.protocol.slice(0, -1) as "http" | "https",
            hostname: supabaseOrigin.hostname,
            port: supabaseOrigin.port,
            pathname: `/storage/v1/object/public/${storageBucket}/**`,
            search: "",
          },
        ]
      : [],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/en/about", destination: "/en#about", permanent: true },
      { source: "/ar", destination: "/", permanent: true },
      { source: "/ar/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
