import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [{
      source: "/medicion/alta",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors https://app.capellaops.com" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" }
      ]
    }];
  },
  async redirects() {
    return [{ source: "/:legacy([Hh]ome)", destination: "/", permanent: true }];
  }
};

export default nextConfig;
