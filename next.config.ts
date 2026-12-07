import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/faq", destination: "/#faq", permanent: true },
      { source: "/panduan-grosir", destination: "/produk", permanent: true },
      { source: "/tentang-kami", destination: "/kontak", permanent: true },
      { source: "/lupa-password", destination: "/", permanent: true },
    ];
  },
  images: {
    // Vercel's image optimization quota on this plan runs out, after which new sizes return 402
    // and photos disappear on phones. Uploads are resized in the browser instead (src/lib/image-compress.ts).
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "drive.google.com",
        pathname: "/thumbnail",
      },
    ],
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
