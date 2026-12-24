import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@nordicgrid/catalog", "@nordicgrid/sim-engine", "@nordicgrid/agents"],
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/tura", destination: "/quiz", permanent: false },
      { source: "/tablou", destination: "/lectii", permanent: false },
      { source: "/schema", destination: "/lectii", permanent: false },
      { source: "/teren", destination: "/quiz", permanent: false },
      { source: "/tutor", destination: "/lectii", permanent: false },
      { source: "/cariera", destination: "/lectii", permanent: false },
      { source: "/plan", destination: "/lectii", permanent: false },
      { source: "/adeverinta", destination: "/lectii", permanent: false },
      { source: "/glosar", destination: "/lectii", permanent: false },
      { source: "/calificare", destination: "/lectii", permanent: false },
    ];
  },
};

export default nextConfig;
