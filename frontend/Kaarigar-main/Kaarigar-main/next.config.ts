import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000", // Adjust this if your backend runs on a different port
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
