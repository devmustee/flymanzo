import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF first (smallest), WebP fallback; browsers without either get the original format.
    formats: ["image/avif", "image/webp"],
    // 45 for photos that sit under dark overlays (the home hero); 75 is the default for everything else.
    qualities: [45, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.wakanow.com",
        pathname: "/Images/flight-logos/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
