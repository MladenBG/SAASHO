/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/template2/:path*',
        destination: '/api/proxy-store/template2/:path*',
      },
      {
        source: '/videos-source/:path*',
        destination: '/api/proxy-store/videos-source/:path*',
      },
      {
        source: '/css/:path*',
        destination: '/api/proxy-store/css/:path*',
      },
      {
        source: '/js/:path*',
        destination: '/api/proxy-store/js/:path*',
      },
      {
        source: '/images/:path*',
        destination: '/api/proxy-store/images/:path*',
      },
      {
        source: '/fonts/:path*',
        destination: '/api/proxy-store/fonts/:path*',
      },
      {
        source: '/flowplayer/:path*',
        destination: '/api/proxy-store/flowplayer/:path*',
      },
    ];
  }
};

module.exports = nextConfig;
