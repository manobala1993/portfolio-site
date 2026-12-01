/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',          // fully static: deploys to GitHub Pages with no server
  trailingSlash: true,       // /tools/soql-builder/ -> index.html, works on any static host
  images: { unoptimized: true },
  reactStrictMode: true,
};
export default nextConfig;
