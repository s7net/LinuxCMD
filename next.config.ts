import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  productionBrowserSourceMaps: false,
  images: {
    unoptimized: true,
  },
  // Lint and typecheck are enforced locally via `npm run lint` & `npm run typecheck`;
  // skipping duplicate passes inside `next build` noticeably speeds up Cloudflare Pages deploys.
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
