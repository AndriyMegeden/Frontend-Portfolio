import initSplitText from "./init-split-text";
import { initI18n } from "./i18n";

export default function simpleLoader() {
  const loader = document.getElementById("loader");

  async function waitForFonts() {
    try {
      await document.fonts.ready;

      await Promise.all([
        document.fonts.load('400 1rem "Poppins"'),
        document.fonts.load('600 1rem "Poppins"'),
        document.fonts.load('700 1rem "Poppins"'),
      ]);
    } catch (error) {
      console.warn("Помилка при завантаженні шрифтів:", error);
    }
  }

  async function simulateLoading() {
    try {
      initI18n();
      await waitForFonts();
      await initSplitText();

      loader.classList.add("loading-ended");

      requestAnimationFrame(() => {
        loader.classList.add("loaded");
        document.body.classList.add("loaded");

        const onLoaderLoaded = new CustomEvent("onLoaderLoaded");
        window.dispatchEvent(onLoaderLoaded);
      });
    } catch (error) {
      console.error("Помилка під час завантаження:", error);
    }
  }

  document.addEventListener("DOMContentLoaded", simulateLoading);
}
