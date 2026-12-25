import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the Arena live-preview proxy host to load dev assets.
  allowedDevOrigins: ["*.e2b.app"],
  // Alytus College merged into Kauno kolegija (2024): keep old shared links working.
  async redirects() {
    return [
      { source: "/universities/alytus-college", destination: "/universities/kauno-kolegija", permanent: true },
      { source: "/pakistan/universities/alytus-college", destination: "/pakistan/universities/kauno-kolegija", permanent: true },
    ];
  },
};

export default nextConfig;
