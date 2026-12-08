import gsap from "gsap";

export function heroCardTilt() {
  const section = document.querySelector(".hero-section");
  const card = document.querySelector(".hero-section__visual-card");

  if (!section || !card) return;

  const isMobile = window.innerWidth < 768;

  if (isMobile) {
    gsap.set(card, {
      rotation: 4,
      rotationX: 0,
      rotationY: 0,
      x: 0,
      y: 0,
      scale: 1,
      transformPerspective: 1200,
      transformOrigin: "center center",
    });

    const updateParallax = () => {
      const rect = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      const progress =
        (viewportHeight - rect.top) / (viewportHeight + rect.height);

      const clampedProgress = Math.max(0, Math.min(1, progress));

      const y = (clampedProgress - 0.5) * -120;
      const rotation = 4 + (clampedProgress - 0.5) * 12;
      const scale = 1 + Math.abs(clampedProgress - 0.5) * 0.04;

      gsap.to(card, {
        y,
        rotation,
        scale,
        duration: 0.5,
        ease: "power2.out",
        overwrite: true,
      });
    };

    window.addEventListener("scroll", updateParallax, {
      passive: true,
    });

    updateParallax();

    return;
  }


  gsap.set(card, {
    rotation: 4,
    rotationX: 0,
    rotationY: 0,
    x: 0,
    y: 0,
    z: 0,
    scale: 1,
    transformPerspective: 1200,
    transformOrigin: "center center",
  });

  const rotationXTo = gsap.quickTo(card, "rotationX", {
    duration: 0.8,
    ease: "power3.out",
  });

  const rotationYTo = gsap.quickTo(card, "rotationY", {
    duration: 0.8,
    ease: "power3.out",
  });

  const xTo = gsap.quickTo(card, "x", {
    duration: 1,
    ease: "power3.out",
  });

  const yTo = gsap.quickTo(card, "y", {
    duration: 1,
    ease: "power3.out",
  });

  const zTo = gsap.quickTo(card, "z", {
    duration: 0.8,
    ease: "power3.out",
  });

  const scaleTo = gsap.quickTo(card, "scale", {
    duration: 0.8,
    ease: "power3.out",
  });

  section.addEventListener("mousemove", (event) => {
    const rect = section.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const xPercent = x - 0.5;
    const yPercent = y - 0.5;

    rotationXTo(-yPercent * 28);
    rotationYTo(xPercent * 28);

    xTo(xPercent * 18);
    yTo(yPercent * 18);

    zTo(35);
    scaleTo(1.025);
  });

  section.addEventListener("mouseleave", () => {
    rotationXTo(0);
    rotationYTo(0);

    xTo(0);
    yTo(0);

    zTo(0);
    scaleTo(1);
  });
}
