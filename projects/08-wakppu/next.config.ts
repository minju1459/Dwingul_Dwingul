import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ["@dwingul/audio", "@dwingul/canvas"],
};

export default nextConfig;
