/** @type {import('next').NextConfig} */
const isGithubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig = {
  reactStrictMode: false,
  ...(isGithubPages
    ? {
        output: 'export',
        basePath: '/KlinixFlow',
        trailingSlash: true,
        images: {
          unoptimized: true,
        },
      }
    : {}),
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
