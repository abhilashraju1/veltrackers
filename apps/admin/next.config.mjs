/** @type {import('next').NextConfig} */
const mode = process.env.VELTRACKERS_ISOLATED_MODE;
const distDir = mode === 'test' ? '.next-test' : mode === 'uat' ? '.next-uat' : '.next';

const nextConfig = {
  distDir,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
