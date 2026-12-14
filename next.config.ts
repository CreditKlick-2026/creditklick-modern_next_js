import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Trailing Slash Consistency - ensures all URLs end without trailing slash
  trailingSlash: false,

  // Tree-shake heavy libraries - only imports actually used will be bundled
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'framer-motion',
      'date-fns',
    ],
  },

  // Image Optimization for faster page loads
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Compression & Security
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,

  // System-Engineer level HTTP Headers & Cache-Control Policies
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      ...(process.env.NODE_ENV === 'production'
        ? [
            {
              source: '/_next/static/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=31536000, immutable',
                },
              ],
            },
          ]
        : [
            {
              source: '/_next/static/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'no-store',
                },
              ],
            },
          ]),
      {
        source: '/animations/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, stale-while-revalidate=2592000',
          },
        ],
      },
      {
        source: '/js/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },

  // WWW to Non-WWW Redirect (handled via redirects)
  async redirects() {
    return [
      {
        source: '/creditcards',
        destination: '/credit-cards',
        permanent: true,
      },
      {
        source: '/creditklick',
        destination: '/',
        permanent: true,
      },
      {
        // the /login page was removed: login is a popup now (the header opens it for ?login=1)
        source: '/login',
        destination: '/?login=1',
        permanent: false,
      },
    ];
  },

  // Proxy to backend fallback if local route does not exist
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/assets/:path*',
          destination: '/images/:path*',
        },
        {
          source: '/img/:path*',
          destination: '/images/:path*',
        },
      ],
      fallback: [
        {
          source: '/api/v1/:path*',
          // Production API (HTTPS). Override per environment with BACKEND_API_URL.
          destination: `${(process.env.BACKEND_API_URL || 'https://api.creditklick.com/api/v1').replace(/\/+$/, '')}/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
