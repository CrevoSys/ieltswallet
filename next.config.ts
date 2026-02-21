import type { NextConfig } from "next";

const nextConfig: NextConfig = {

  images: {
    domains: ["i.pravatar.cc", "images.unsplash.com"],
  },

  /* config options here */
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
