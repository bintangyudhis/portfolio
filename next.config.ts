import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Baseline security headers on every response (added 2026-12-03).
  // Deliberately no Content-Security-Policy here: the page loads fonts
  // and images from several origins and a wrong policy would break the
  // site; the headers below close the cheap holes (MIME sniffing,
  // clickjacking, referrer leakage, plaintext downgrade) without that
  // risk.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  images: {
    // CMS-uploaded media lives in the public Supabase Storage bucket
    // `portfolio-media` on the shared `dompetku` project.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
