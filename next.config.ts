import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Databázu pripravuje server sám pri štarte (src/instrumentation.ts)
     a dá sa to vyvolať aj tlačidlom v administrácii. V oboch prípadoch
     musia .sql súbory ísť aj do serverovej časti nasadenia. */
  outputFileTracingIncludes: {
    "/**": ["./migracie/**/*.sql"],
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
