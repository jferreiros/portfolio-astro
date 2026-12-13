import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";

export default defineConfig({
  site: "https://jferreiros.com",
  output: "static",
  adapter: vercel(),
});
