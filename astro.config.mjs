import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel/serverless";

export default defineConfig({
  site: "https://jferreiros.com",
  output: "hybrid",
  adapter: vercel(),
});
