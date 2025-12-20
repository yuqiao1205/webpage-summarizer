import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel/serverless can externalize node_modules at runtime. JSDOM 27 pulls in
  // ESM-only deps (e.g. parse5@8) which can break if loaded via CommonJS require.
  // Transpiling/bundling these packages avoids the external require() path.
  transpilePackages: ["jsdom", "parse5"],
};

export default nextConfig;
