import { createHash } from "node:crypto";
import {
  mkdir,
  readFile,
  readdir,
  stat,
  unlink,
  writeFile,
} from "node:fs/promises";
import { join, resolve } from "node:path";
import sharp from "sharp";
import config from "./responsive-images.config.js";
import {
  imageIdFromPath,
  parseHtmlAttributes,
  parseWidths,
  sourcePathFromHtml,
} from "./responsive-image-utils.js";

const manifestPath = join(config.outputDir, "manifest.json");
const responsiveImagePattern =
  /<img\b(?=[^>]*\bdata-responsive(?:\s|=|>|\/))[^>]*\/?>/g;

function toWebPath(filePath) {
  return `/${filePath.replaceAll("\\", "/")}`;
}

async function readManifest() {
  try {
    return JSON.parse(await readFile(manifestPath, "utf8"));
  } catch {
    return { version: 2, images: {} };
  }
}

function resolveImageSettings(id, widths) {
  const override = config.overrides[id] ?? {};
  return {
    widths: override.widths ?? widths,
    formats: Object.fromEntries(
      Object.entries(config.formats).map(([format, options]) => [
        format,
        { ...options, ...override.formats?.[format] },
      ]),
    ),
  };
}

function addDiscoveredImage(images, image) {
  const existing = images.get(image.id);

  if (existing && existing.source !== image.source) {
    throw new Error(
      `Responsive image id "${image.id}" is used for different files. ` +
        "Add a unique data-responsive-id to one of them.",
    );
  }

  images.set(image.id, image);
}

async function discoverResponsiveImages() {
  const htmlFiles = (await readdir(".")).filter((file) => file.endsWith(".html"));
  const images = new Map();

  for (const htmlFile of htmlFiles) {
    const html = await readFile(htmlFile, "utf8");

    for (const tag of html.matchAll(responsiveImagePattern)) {
      const attributes = parseHtmlAttributes(tag[0]);
      const source = sourcePathFromHtml(attributes.get("src"));

      if (!source) {
        throw new Error(`${htmlFile}: data-responsive image requires a src.`);
      }

      const id =
        attributes.get("data-responsive-id") || imageIdFromPath(source);
      const mobileSource = sourcePathFromHtml(attributes.get("data-mobile-src"));
      const primaryWidths =
        parseWidths(attributes.get("data-widths")) ||
        (mobileSource ? config.widths.desktop : config.widths.default);

      addDiscoveredImage(images, {
        id,
        source,
        ...resolveImageSettings(id, primaryWidths),
      });

      if (mobileSource) {
        const mobileId =
          attributes.get("data-mobile-id") || imageIdFromPath(mobileSource);
        const mobileWidths =
          parseWidths(attributes.get("data-mobile-widths")) ||
          config.widths.mobile;

        addDiscoveredImage(images, {
          id: mobileId,
          source: mobileSource,
          ...resolveImageSettings(mobileId, mobileWidths),
        });
      }
    }
  }

  return images;
}

function createSignature(sourceStats, imageConfig) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        sourceSize: sourceStats.size,
        sourceModified: sourceStats.mtimeMs,
        widths: imageConfig.widths,
        formats: imageConfig.formats,
      }),
    )
    .digest("hex");
}

async function outputsExist(image) {
  try {
    await Promise.all(
      Object.values(image.formats)
        .flat()
        .map(({ file }) => stat(resolve(file.slice(1)))),
    );
    return true;
  } catch {
    return false;
  }
}

async function generateImage(imageConfig, previousImage) {
  const sourcePath = resolve(imageConfig.source);
  const metadata = await sharp(sourcePath).metadata();
  const sourceStats = await stat(sourcePath);
  const signature = createSignature(sourceStats, imageConfig);

  if (
    previousImage?.signature === signature &&
    (await outputsExist(previousImage))
  ) {
    return { image: previousImage, generated: 0 };
  }

  const widths = imageConfig.widths.filter((width) => width <= metadata.width);
  const image = {
    source: imageConfig.source,
    signature,
    aspectRatio: metadata.width / metadata.height,
    formats: {},
  };
  let generated = 0;

  for (const [format, options] of Object.entries(imageConfig.formats)) {
    image.formats[format] = [];

    for (const width of widths) {
      const height = Math.round(width / image.aspectRatio);
      const filename = `${imageConfig.id}-${width}.${format}`;
      const outputPath = join(config.outputDir, filename);

      await sharp(sourcePath)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        [format](options)
        .toFile(outputPath);

      image.formats[format].push({
        width,
        height,
        file: toWebPath(outputPath),
      });
      generated += 1;
    }
  }

  return { image, generated };
}

async function removeStaleOutputs(manifest) {
  const expectedFiles = new Set(
    Object.values(manifest.images)
      .flatMap((image) => Object.values(image.formats).flat())
      .map(({ file }) => file.split("/").at(-1)),
  );
  const generatedFiles = await readdir(config.outputDir);

  await Promise.all(
    generatedFiles
      .filter(
        (file) => file !== "manifest.json" && !expectedFiles.has(file),
      )
      .map((file) => unlink(join(config.outputDir, file))),
  );
}

export async function generateResponsiveImages({ silent = false } = {}) {
  await mkdir(config.outputDir, { recursive: true });
  const discoveredImages = await discoverResponsiveImages();
  const previousManifest = await readManifest();
  const manifest = { version: 2, images: {} };
  let generated = 0;

  for (const [id, imageConfig] of discoveredImages) {
    const result = await generateImage(imageConfig, previousManifest.images[id]);
    manifest.images[id] = result.image;
    generated += result.generated;
  }

  await removeStaleOutputs(manifest);
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  if (!silent) {
    console.log(
      generated === 0
        ? `Responsive images are up to date (${discoveredImages.size} sources).`
        : `Generated ${generated} variants from ${discoveredImages.size} sources.`,
    );
  }
}

const isDirectRun = process.argv[1]?.endsWith("generate-responsive-images.js");

if (isDirectRun) {
  generateResponsiveImages().catch((error) => {
    console.error("Responsive image generation failed:", error);
    process.exitCode = 1;
  });
}
