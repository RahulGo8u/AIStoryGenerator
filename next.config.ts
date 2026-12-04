import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // The mongodb driver is a Node-only package; keep it out of the bundler.
  serverExternalPackages: ["mongodb"],
};

export default nextConfig;
