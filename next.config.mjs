/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [{
      source: "/native-physics-book/runtime/:revision([a-f0-9-]+)/:path*",
      destination: "/native-physics-book/:path*",
    }];
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
