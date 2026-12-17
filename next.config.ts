import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Trang /admin tải ảnh lên qua Server Action (ảnh ≤ 4 MB; Vercel giới hạn body 4,5 MB)
    serverActions: { bodySizeLimit: "4.5mb" },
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
