import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function accordion() {
  const lists = document.querySelectorAll('.faq-section__list');

  lists.forEach((list) => {
    const cards = list.querySelectorAll('.faq-card');

    cards.forEach((card, index) => {
      const body = card.querySelector('.faq-card__body');

      if (!body) return;

      if (card.classList.contains('active') || index === 0) {
        card.classList.add('active');
        gsap.set(body, { height: 'auto' });
      } else {
        card.classList.remove('active');
        gsap.set(body, { height: 0 });
      }

      card.addEventListener('click', () => {
        if (card.classList.contains('active')) return;

        cards.forEach((c) => {
          const currentBody = c.querySelector('.faq-card__body');
          if (!currentBody) return;

          if (c.classList.contains('active')) {
            c.classList.remove('active');
            gsap.to(currentBody, {
              height: 0,
              duration: 0.5,
              ease: 'power2.out',
              onUpdate: () => {
                ScrollTrigger.refresh();
              },
              onComplete: () => {
                ScrollTrigger.refresh();
              },
            });
          }
        });

        card.classList.add('active');
        gsap.set(body, { height: 'auto' });
        const targetHeight = body.offsetHeight;

        gsap.fromTo(
          body,
          { height: 0 },
          {
            height: targetHeight,
            duration: 0.5,
            ease: 'power2.out',
            onUpdate: () => {
              ScrollTrigger.refresh();
            },
            onComplete: () => {
              gsap.set(body, { height: 'auto' });
              ScrollTrigger.refresh();
            },
          },
        );
      });
    });
  });
}
