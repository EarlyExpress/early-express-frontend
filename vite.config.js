import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // 또는 '0.0.0.0'
    // 필요시 cors 설정도
  },
});
