import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function setupVh() {
  const root = document.documentElement;
  const vv = window.visualViewport;

  let prevWidth = window.innerWidth;
  let prevHeight = window.innerHeight;
  let frameId = null;

  const measure = () => {
    const inner = window.innerHeight;
    const visual = vv ? Math.round(vv.height) : inner;

    const large = Math.max(
        Math.round(window.screen.height || 0),
        Math.round(inner || 0),
        Math.round(visual || 0),
        Math.round(document.documentElement.clientHeight || 0),
    );

    return {
      svh: visual,
      dvh: inner,
      lvh: large,
      inner,
    };
  };

  const apply = () => {
    const { svh, dvh, lvh, inner } = measure();

    root.style.setProperty('--svh', `${svh}px`);
    root.style.setProperty('--dvh', `${dvh}px`);
    root.style.setProperty('--lvh', `${lvh}px`);
    root.style.setProperty('--inner-vh', `${inner}px`);
  };

  const update = () => {
    if (frameId !== null) return;

    frameId = requestAnimationFrame(() => {
      frameId = null;

      const width = window.innerWidth;
      const height = window.innerHeight;

      const widthChanged = width !== prevWidth;
      const heightChanged = height !== prevHeight;

      const isDesktop = width >= 1200;

      const shouldUpdate =
          widthChanged ||
          (isDesktop && heightChanged);

      prevWidth = width;
      prevHeight = height;

      if (!shouldUpdate) return;

      apply();

      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });
  };

  apply();

  window.addEventListener('resize', update, {
    passive: true,
  });

  if (vv) {
    vv.addEventListener('resize', update, {
      passive: true,
    });
  }

  return () => {
    window.removeEventListener('resize', update);

    if (vv) {
      vv.removeEventListener('resize', update);
    }

    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
  };
}
