import fontPreloads from "./font-preloads.config.js";

function getPageName(path) {
  if (!path || path === "/") return "index.html";
  return path.split("/").filter(Boolean).at(-1) || "index.html";
}

export function fontPreloadsPlugin() {
  return {
    name: "font-preloads",
    transformIndexHtml: {
      order: "pre",
      handler(_html, context) {
        const pageName = getPageName(context.path);
        const fonts = fontPreloads.pages[pageName] ?? fontPreloads.default;

        return {
          tags: [...new Set(fonts)].map((font) => ({
            tag: "link",
            attrs: {
              rel: "preload",
              href: `/src/fonts/${font}`,
              as: "font",
              type: "font/woff2",
              crossorigin: "",
            },
            injectTo: "head",
          })),
        };
      },
    },
  };
}
