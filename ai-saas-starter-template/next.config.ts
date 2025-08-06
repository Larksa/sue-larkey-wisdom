import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Enable server actions when we add them
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
