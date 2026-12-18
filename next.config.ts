import type { NextConfig } from "next";

const staticBuild = process.env.ORVANTAA_STATIC === "1";

const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: {
    agentFeedback: true,
  },
  output: staticBuild ? "export" : undefined,
  images: { unoptimized: true },
  cacheComponents: !staticBuild,
  partialPrefetching: !staticBuild,
};

export default nextConfig;
