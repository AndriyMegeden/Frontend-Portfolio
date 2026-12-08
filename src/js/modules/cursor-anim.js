import gsap from 'gsap';

export function cursorTrail() {
  if (window.innerWidth < 768) return;
  if (!document.body) return;

  const trail = document.createElement('div');

  trail.className = 'cursor-trail';

  document.body.appendChild(trail);

  const particles = [];
  const particleCount = 10;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('span');

    particle.className = 'cursor-trail__particle';

    trail.appendChild(particle);

    particles.push({
      element: particle,
      x: mouseX,
      y: mouseY,
    });
  }

  if (!particles.length) return;

  window.addEventListener('mousemove', (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
  });

  gsap.ticker.add(() => {
    if (!trail.isConnected) return;

    let targetX = mouseX;
    let targetY = mouseY;

    particles.forEach((particle, index) => {
      if (!particle.element) return;

      const speed = index === 0 ? 0.18 : 0.42;

      particle.x += (targetX - particle.x) * speed;
      particle.y += (targetY - particle.y) * speed;

      const progress = index / (particleCount - 1);

      gsap.set(particle.element, {
        x: particle.x,
        y: particle.y,
        opacity: 0.45 * (1 - progress),
      });

      targetX = particle.x;
      targetY = particle.y;
    });
  });
}