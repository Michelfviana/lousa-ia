import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_ACTIONS === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  basePath: isGitHubPages ? "/lousa-ia" : "",
  assetPrefix: isGitHubPages ? "/lousa-ia/" : undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
