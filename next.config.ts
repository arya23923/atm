import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // React strict mode for better development
  reactStrictMode: true,
  
  // Compress responses
  compress: true,
  
  // Disable x-powered-by header for security
  poweredByHeader: false,
  
  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [],
    dangerouslyAllowSVG: false,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  
  // Headers for security
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
  
  // Output configuration for deployment
  output: 'standalone',
  
  // Environment variables that will be exposed to the browser
  env: {
    NEXT_PUBLIC_APP_NAME: 'ATM Simulator',
    NEXT_PUBLIC_APP_VERSION: '1.0.0',
  },
  
  // Enable logging in production
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  
  // Experimental features (optional - use with caution)
  experimental: {
    // Enable server components features
    serverComponentsExternalPackages: ['mongoose', 'bcryptjs'],
  },
};

export default nextConfig;