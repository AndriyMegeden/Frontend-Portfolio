import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

export default function initSplitText() {
  function preserveNbspGroups(element) {
    if (element.dataset.nbspPrepared) return;

    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const textNodes = [];

    while (walker.nextNode()) {
      textNodes.push(walker.currentNode);
    }

    textNodes.forEach((node) => {
      const text = node.textContent;

      if (!text || !text.includes('\u00A0')) return;

      const parts = text.split(/(\S*\u00A0\S*)/g);
      const fragment = document.createDocumentFragment();

      parts.forEach((part) => {
        if (!part) return;

        if (part.includes('\u00A0')) {
          const span = document.createElement('span');
          span.className = 'split-nbsp-group';
          span.style.whiteSpace = 'nowrap';
          span.textContent = part;
          fragment.appendChild(span);
        } else {
          fragment.appendChild(document.createTextNode(part));
        }
      });

      node.parentNode.replaceChild(fragment, node);
    });

    element.dataset.nbspPrepared = 'true';
  }

  function splitTextOnce(selector, options) {
    document.querySelectorAll(selector).forEach((element) => {
      preserveNbspGroups(element);

      if (!element.dataset.splitApplied) {
        const split = new SplitText(element, options);
        const newElement = element;
        newElement.dataset.splitApplied = 'true';
        newElement.splitInstance = split;
      }
    });
  }

  return new Promise((resolve, reject) => {
    try {
      splitTextOnce('[text-split]', {
        type: 'words, chars',
        wordsClass: 'word',
        charsClass: 'char',
      });

      splitTextOnce('[word-split]', {
        type: 'lines, words',
        linesClass: 'line',
        wordsClass: 'word',
      });

      splitTextOnce('[line-split]', {
        type: 'lines',
        linesClass: 'line',
      });

      splitTextOnce('[line-split-nested] > p, [line-split-nested] > *', {
        type: 'lines,words',
        linesClass: 'line-wrap',
        wordsClass: 'word',
      });

      splitTextOnce('[line-split-nested-all]', {
        type: 'lines,words',
        linesClass: 'line-wrap',
        wordsClass: 'word',
      });

      splitTextOnce('[line-wrap-split], .line-wrap-split', {
        type: 'lines,words',
        linesClass: 'line-wrap',
        wordsClass: 'word',
      });

      document.querySelectorAll('.line-wrap').forEach((line) => {
        if (!line.dataset.wrapped) {
          const lineContent = line.innerHTML;
          line.innerHTML = `<span class="line" style="display: inline-block;">${lineContent}</span>`;
          line.dataset.wrapped = 'true';
        }
      });

      document.querySelectorAll('.spacer').forEach((spacer) => {
        const parentLine = spacer.closest('.line');
        if (parentLine) {
          parentLine.prepend(spacer);
        }
      });

      resolve();
    } catch (error) {
      console.error('Error in initSplitText:', error);
      reject(error);
    }
  });
}
