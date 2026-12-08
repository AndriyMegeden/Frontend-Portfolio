import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  imageIdFromPath,
  parseHtmlAttributes,
  sourcePathFromHtml,
} from "./responsive-image-utils.js";
import { generateResponsiveImages } from "./generate-responsive-images.js";

const manifestPath = resolve("src/assets/images/generated/manifest.json");

function renderAttribute(name, value) {
  return value === true ? name : `${name}="${value}"`;
}

function renderSrcset(variants) {
  return variants.map(({ file, width }) => `${file} ${width}w`).join(", ");
}

function selectFallback(image) {
  const variants = image.formats.webp;
  return variants.find(({ width }) => width >= 1200) ?? variants.at(-1);
}

function renderSources(image, sizes, media) {
  return ["avif", "webp"]
    .map((format) => {
      const mediaAttribute = media ? ` media="${media}"` : "";
      return `<source type="image/${format}"${mediaAttribute} srcset="${renderSrcset(
        image.formats[format],
      )}" sizes="${sizes}">`;
    })
    .join("\n");
}

function renderResponsiveImage(tag, manifest) {
  const attributes = parseHtmlAttributes(tag);
  const source = sourcePathFromHtml(attributes.get("src"));
  const mobileSource = sourcePathFromHtml(attributes.get("data-mobile-src"));
  const imageId =
    attributes.get("data-responsive-id") || imageIdFromPath(source);
  const mobileImageId = mobileSource
    ? attributes.get("data-mobile-id") || imageIdFromPath(mobileSource)
    : null;
  const image = manifest.images[imageId];
  const mobileImage = mobileImageId ? manifest.images[mobileImageId] : null;

  if (!image) {
    throw new Error(`Responsive image "${imageId}" is missing from the manifest.`);
  }
  if (mobileImageId && !mobileImage) {
    throw new Error(
      `Responsive mobile image "${mobileImageId}" is missing from the manifest.`,
    );
  }

  const sizes = attributes.get("sizes") || "100vw";
  const pictureClass = attributes.get("class");
  const imageClass = attributes.get("data-image-class");
  const priority = attributes.has("data-priority");
  const fallback = selectFallback(image);
  const generatedAttributes = new Set([
    "src",
    "srcset",
    "sizes",
    "width",
    "height",
    "loading",
    "decoding",
    "fetchpriority",
    "data-responsive",
    "data-responsive-id",
    "data-mobile-src",
    "data-mobile-id",
    "data-widths",
    "data-mobile-widths",
    "class",
    "data-image-class",
    "data-priority",
  ]);
  const imageAttributes = [...attributes]
    .filter(([name]) => !generatedAttributes.has(name))
    .map(([name, value]) => renderAttribute(name, value));

  if (imageClass) {
    imageAttributes.push(`class="${imageClass}"`);
  }

  imageAttributes.push(
    `src="${fallback.file}"`,
    `srcset="${renderSrcset(image.formats.webp)}"`,
    `sizes="${sizes}"`,
    `width="${fallback.width}"`,
    `height="${fallback.height}"`,
    'decoding="async"',
    priority ? 'fetchpriority="high"' : 'loading="lazy"',
  );

  const sources = mobileImage
    ? [
        renderSources(mobileImage, sizes, "(max-width: 1199px)"),
        renderSources(image, sizes, "(min-width: 1200px)"),
      ].join("\n")
    : renderSources(image, sizes);
  const pictureAttribute = pictureClass ? ` class="${pictureClass}"` : "";

  return `<picture${pictureAttribute}>\n${sources}\n<img ${imageAttributes.join(
    " ",
  )}>\n</picture>`;
}

export function responsiveImagesPlugin() {
  let isDevelopment = false;
  let generationPromise = null;

  return {
    name: "responsive-images",
    configResolved(config) {
      isDevelopment = config.command === "serve";
    },
    transformIndexHtml: {
      order: "pre",
      async handler(html) {
        if (isDevelopment) {
          generationPromise ??= generateResponsiveImages({ silent: true });

          try {
            await generationPromise;
          } finally {
            generationPromise = null;
          }
        }

        const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
        return html.replace(
          /<img\b(?=[^>]*\bdata-responsive(?:\s|=|>|\/))[^>]*\/?>/g,
          (tag) => renderResponsiveImage(tag, manifest),
        );
      },
    },
  };
}
