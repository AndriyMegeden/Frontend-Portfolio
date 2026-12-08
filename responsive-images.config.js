export default {
  outputDir: "src/assets/images/generated",
  widths: {
    default: [480, 768, 1024, 1440, 1920],
    mobile: [480, 768, 960],
    desktop: [1024, 1440, 1920, 2560],
  },
  formats: {
    avif: { quality: 48, effort: 5 },
    webp: { quality: 74, effort: 6, smartSubsample: true },
  },
  overrides: {
    // "special-banner": {
    //   widths: [640, 960, 1280],
    //   formats: { avif: { quality: 52 } },
    // },
  },
};
