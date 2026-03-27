const nextConfig = {
  reactStrictMode: false,
  images: { unoptimized: true },
  experimental: { missingSuspenseWithCSRBailout: false },
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false, net: false, tls: false,
    }
    return config
  },
}
module.exports = nextConfig
