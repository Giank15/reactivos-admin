import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        // Reemplaza esto con la URL real de tu backend en Coolify
        destination: 'https://api.reactivos.neoluminastudio.com/api/:path*',
      },
    ];
  },
};

export default nextConfig;