import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: "/:legacy([Hh]ome)", destination: "/", permanent: true }];
  }
};

export default nextConfig;
