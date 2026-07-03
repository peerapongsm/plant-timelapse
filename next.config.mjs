/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: "/plant-timelapse",
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
