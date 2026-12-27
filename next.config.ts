import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{
      source: "/Caesar-Ferdiana-Suwandi-CV.pdf",
      destination: "/cv/CV.pdf",
      permanent: false,
    }];
  },
};

export default nextConfig;
