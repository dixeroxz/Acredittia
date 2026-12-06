/** @type {import('next').NextConfig} */
const nextConfig = {
  // Docker usa el servidor standalone. En Vercel ese modo rompe el build.
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
};
export default nextConfig;
