import { basename, extname } from "node:path";

export function parseHtmlAttributes(tag) {
  const attributes = new Map();
  const source = tag.replace(/^<img\s*|\s*\/?>$/g, "");
  const pattern = /([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

  for (const match of source.matchAll(pattern)) {
    attributes.set(match[1], match[2] ?? match[3] ?? match[4] ?? true);
  }

  return attributes;
}

export function imageIdFromPath(filePath) {
  return basename(filePath, extname(filePath))
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function sourcePathFromHtml(source) {
  if (!source || source === true) return null;
  return source.replace(/^\//, "");
}

export function parseWidths(value) {
  if (!value || value === true) return null;
  return value
    .split(",")
    .map(Number)
    .filter((width) => Number.isInteger(width) && width > 0);
}
