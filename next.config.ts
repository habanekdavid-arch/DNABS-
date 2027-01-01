import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Migrácie sa dajú spustiť tlačidlom v administrácii, takže .sql
     súbory musia ísť aj do serverovej časti nasadenia. */
  outputFileTracingIncludes: {
    "/admin": ["./migracie/**/*.sql"],
    "/admin/**": ["./migracie/**/*.sql"],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.dnabs.online" }],
        destination: "https://dnabs.online/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
