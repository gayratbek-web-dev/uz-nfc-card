import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Profiles live in ./profiles/*.json and are read with `fs`.
  // Profile pages, vCards and QR codes are built at build time, but the contact form
  // (a Server Action) reads the profile at request time, so the JSON files must ship with the server bundle.
  outputFileTracingIncludes: {
    "/**": ["./profiles/**/*.json"],
  },
};

export default nextConfig;
