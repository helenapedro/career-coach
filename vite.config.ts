import { defineConfig } from "vite";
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
});
