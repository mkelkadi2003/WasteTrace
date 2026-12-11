import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    workerThreads: true,
    serverActions: {
      // Report photos are up to 4 MB.
      bodySizeLimit: "5mb",
    },
  },
};

export default nextConfig;
