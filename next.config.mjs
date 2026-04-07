/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: {
    serverComponentsExternalPackages: ['@qdrant/js-client-rest'],
  },
}

export default nextConfig
