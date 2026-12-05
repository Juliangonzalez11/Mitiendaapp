import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tell Turbopack where the project root is (avoids the warning about package-lock.json)
  turbopack: {
    root: __dirname,
  },
  /* config options here */
};

export default nextConfig;
