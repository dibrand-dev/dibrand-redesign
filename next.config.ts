import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'fduftfijlyqyzfbvbtmo.supabase.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'mdvyvqphumrciekgjlfb.supabase.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async redirects() {
    return [
      // 1. Host redirect: non-www to www (301)
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'dibrand.co',
          },
        ],
        destination: 'https://www.dibrand.co/:path*',
        permanent: true,
      },
      // 2. Legacy Terms of Service (301)
      {
        source: '/terms-of-service',
        destination: '/en/terms',
        permanent: true,
      },
      {
        source: '/en/terms-of-service',
        destination: '/en/terms',
        permanent: true,
      },
      {
        source: '/es/terminos-del-servicio',
        destination: '/es/terms',
        permanent: true,
      },
      // 3. Legacy Privacy Policy (301)
      {
        source: '/privacy-policy',
        destination: '/en/privacy',
        permanent: true,
      },
      {
        source: '/en/privacy-policy',
        destination: '/en/privacy',
        permanent: true,
      },
      {
        source: '/es/politica-de-privacidad',
        destination: '/es/privacy',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
};

export default nextConfig;
