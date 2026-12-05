import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  generateBuildId: () => `build-${Date.now()}`,
  poweredByHeader: false,
  compress: false,
  outputFileTracingIncludes: {
    '/demo-station': ['./agent-exercises/*/*/workspace/outputs/run-result.md'],
    '/api/agent/workspaces': ['./workspaces/**/*'],
    '/api/agent/run': ['./workspaces/**/*'],
  },
};

export default nextConfig;
