import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Port 8080 matches the Resume Feedback Platform production API CORS
// allowlist, so a real API client can be wired in later without changes.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 8080,
    strictPort: true,
  },
  preview: {
    port: 8080,
    strictPort: true,
  },
  test: {
    environment: "jsdom",
    setupFiles: "src/test/setup.ts",
    // Tests replace fetch; this keeps the .env API address out as well.
    env: { VITE_API_BASE_URL: "https://api.test" },
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
