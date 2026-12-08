import { readdir, mkdir, stat } from "node:fs/promises";
import { basename, extname, join, relative } from "node:path";
import sharp from "sharp";

const sourceDir = "src/assets/images";
const formats = {
  webp: { quality: 74, effort: 6, smartSubsample: true },
  avif: { quality: 55, effort: 5 },
};
const sourceExtensions = new Set([".jpg", ".jpeg", ".png"]);
const outputDirectories = new Set(Object.keys(formats));

async function findSourceImages(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const images = [];

  for (const entry of entries) {
    const filePath = join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!outputDirectories.has(entry.name)) {
        images.push(...(await findSourceImages(filePath)));
      }
      continue;
    }

    if (sourceExtensions.has(extname(entry.name).toLowerCase())) {
      images.push(filePath);
    }
  }

  return images;
}

async function convertImage(sourcePath, format, options) {
  const relativePath = relative(sourceDir, sourcePath);
  const outputDirectory = join(sourceDir, format, relativePath, "..");
  const outputName = `${basename(sourcePath, extname(sourcePath))}.${format}`;
  const outputPath = join(outputDirectory, outputName);

  await mkdir(outputDirectory, { recursive: true });
  await sharp(sourcePath).rotate()[format](options).toFile(outputPath);

  return outputPath;
}

async function optimizeImages() {
  const images = await findSourceImages(sourceDir);

  if (images.length === 0) {
    console.log("No JPG or PNG images found.");
    return;
  }

  const before = await Promise.all(images.map((image) => stat(image)));
  const outputPaths = await Promise.all(
    images.flatMap((image) =>
      Object.entries(formats).map(([format, options]) =>
        convertImage(image, format, options),
      ),
    ),
  );
  const after = await Promise.all(outputPaths.map((image) => stat(image)));

  const sourceBytes = before.reduce((total, file) => total + file.size, 0);
  const outputBytes = after.reduce((total, file) => total + file.size, 0);
  const formatCount = Object.keys(formats).length;

  console.log(
    `Optimized ${images.length} images into ${outputPaths.length} files ` +
      `(${formatCount} formats, ${(sourceBytes / 1200 / 1200).toFixed(1)} MB source, ` +
      `${(outputBytes / 1200 / 1200).toFixed(1)} MB output).`,
  );
}

optimizeImages().catch((error) => {
  console.error("Image optimization failed:", error);
  process.exitCode = 1;
});
