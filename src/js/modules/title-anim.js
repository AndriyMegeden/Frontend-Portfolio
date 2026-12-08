
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function heroTitleAnimation() {
    const titles = document.querySelectorAll('[title-anim]');

    titles.forEach((title) => {
        const strong = title.querySelector('strong');

        const regularChars = [...title.querySelectorAll('.char')].filter(
            (char) => !char.closest('strong')
        );

        const strongChars = strong
            ? [...strong.querySelectorAll('.char')]
            : [];

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: title,
                start: 'top 85%',
                toggleActions: 'play none none none',
            },
        });

        if (regularChars.length) {
            gsap.set(regularChars, {
                yPercent: 120,
                rotation: 8,
                opacity: 0,
                transformOrigin: '0% 100%',
            });

            tl.to(regularChars, {
                yPercent: 0,
                rotation: 0,
                opacity: 1,
                duration: 0.8,
                stagger: 0.045,
                ease: 'power4.out',
            });
        }

        if (strongChars.length) {
            gsap.set(strongChars, {
                yPercent: -100,
                rotationX: -90,
                opacity: 0,
                transformOrigin: '50% 100%',
            });

            tl.to(
                strongChars,
                {
                    yPercent: 0,
                    rotationX: 0,
                    opacity: 1,
                    duration: 0.75,
                    stagger: {
                        each: 0.045,
                        from: 'start',
                    },
                    ease: 'back.out(1.4)',
                },
                regularChars.length ? '-=0.35' : 0
            );
        }
    });
}
