import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // output: "standalone",
  allowedDevOrigins: ["*"],
  experimental: {
    serverActions: {
      bodySizeLimit: '20mb',
    },
  }, 
};

export default nextConfig;
