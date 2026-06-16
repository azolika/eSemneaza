/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Run these as real Node modules in route handlers instead of bundling them,
  // so pdfjs can resolve its worker and pdf-lib works without bundler interference.
  serverExternalPackages: ["pdfjs-dist", "pdf-lib"],
};

export default nextConfig;
