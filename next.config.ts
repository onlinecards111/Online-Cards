import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.ONLINECARDS_DEPLOY === "1" ? { output: "standalone" } : {}),
  outputFileTracingIncludes: {
    "/api/health": ["./drizzle/**/*.sql", "./drizzle/meta/_journal.json"],
  },
};

export default nextConfig;
