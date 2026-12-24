import type { NextConfig } from 'next';

/**
 * Static export configuration for a pure frontend 3D corporate landing page.
 *
 * TODO(security): Because `output: 'export'` emits static HTML/JS/CSS artifacts without a
 * runtime Node server, HTTP security headers (strict CSP with per-request script nonces or
 * hashes, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy)
 * must be enforced at the static host/CDN edge (see `public/_headers`).
 */
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
