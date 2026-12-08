import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import { basename, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { responsiveImagesPlugin } from "./vite-responsive-images.js";
import { fontPreloadsPlugin } from "./vite-font-preloads.js";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

const htmlEntries = Object.fromEntries(
  readdirSync(rootDir)
    .filter((file) => extname(file) === ".html")
    .map((file) => {
      const pageName = basename(file, ".html");
      const entryName =
        pageName === "index" ? "main" : pageName.replaceAll("-", "_");

      return [entryName, resolve(rootDir, file)];
    }),
);

export default defineConfig({
  plugins: [fontPreloadsPlugin(), responsiveImagesPlugin()],
  resolve: {
    alias: { "@": resolve(rootDir, "src") },
  },
  build: {
    outDir: "dist",
    rollupOptions: {
      input: htmlEntries,
      output: {
        entryFileNames: "js/[name].js",
        chunkFileNames: "js/[name].js",
        assetFileNames: (assetInfo) => {
          if (/\.(css)$/.test(assetInfo.name)) return "css/[name][extname]";
          if (/\.(woff2?|eot|ttf|otf)$/.test(assetInfo.name))
            return "fonts/[name][extname]";
          if (/\.(png|jpe?g|gif|svg|webp|avif)$/.test(assetInfo.name))
            return "img/[name][extname]";
          if (/\.(mp4|webm|ogg|mp3|wav|flac|aac)$/.test(assetInfo.name))
            return "media/[name][extname]";
          return "assets/[name][extname]";
        },
      },
    },
  },
});
