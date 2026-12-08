/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    const authUrl = process.env.AUTH_URL || 'http://localhost:4001';
    const coreUrl = process.env.CORE_URL || 'http://localhost:4002';
    const spacesUrl = process.env.SPACES_URL || 'http://localhost:4005';
    const botsUrl = process.env.BOT_GATEWAY_URL || 'http://localhost:4009';
    return [
      { source: '/api/auth/:path*', destination: `${authUrl}/auth/:path*` },
      { source: '/api/core/:path*', destination: `${coreUrl}/:path*` },
      { source: '/api/spaces/:path*', destination: `${spacesUrl}/:path*` },
      { source: '/api/bots/:path*', destination: `${botsUrl}/:path*` },
    ];
  },
};

export default nextConfig;
