import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const initExperienceAnimation = () => {
    const section = document.querySelector(".experience-section");
    if (!section) return () => {};

    const stats = gsap.utils.toArray(".experience-section__stat", section);
    const summaryItems = gsap.utils.toArray(".experience-section__summary-item", section);
    const allCards = [...stats, ...summaryItems];
    const counters = gsap.utils.toArray("[data-count-to]", section);
    const tracks = [...section.querySelectorAll("[data-marquee-track]")];

    const ctx = gsap.context(() => {
        if (allCards.length) {
            gsap.fromTo(
                allCards,
                {
                    autoAlpha: 0,
                    scale: 0.96,
                    clipPath: "inset(0% 0% 100% 0% round 2.2rem)",
                },
                {
                    autoAlpha: 1,
                    scale: 1,
                    clipPath: "inset(0% 0% 0% 0% round 2.2rem)",
                    duration: 0.8,
                    stagger: 0.08,
                    ease: "power3.out",
                    clearProps: "clipPath,transform,opacity,visibility",
                    scrollTrigger: {
                        trigger: ".experience-section__stats",
                        start: "top 82%",
                        toggleActions: "play none none none",
                    },
                }
            );
        }

        counters.forEach((el) => {
            const target = Number(el.dataset.countTo || 0);
            const suffix = el.dataset.countSuffix || "";
            const state = { val: 0 };

            gsap.to(state, {
                val: target,
                duration: target > 20 ? 1.5 : 1,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: ".experience-section__stats",
                    start: "top 85%",
                    toggleActions: "play none none none",
                },
                onUpdate: () => {
                    el.textContent = `${Math.round(state.val)}${suffix}`;
                },
            });
        });
    }, section);

    // Подвійний Marquee, що реагує на швидкість скролу
    let scrollBoost = 0;

    const velocityTrigger = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
            const vel = Math.abs(self.getVelocity()) / 300;
            scrollBoost = Math.min(vel, 6);
        },
    });

    const trackStates = tracks.map((track) => {
        const direction = track.dataset.marqueeTrack === "right" ? 1 : -1;
        return {
            el: track,
            direction,
            pos: direction === 1 ? -50 : 0,
            baseSpeed: direction === 1 ? 0.028 : 0.022,
        };
    });

    const tick = (_, deltaTime) => {
        const dt = Math.min(deltaTime, 40) / 16.666;
        scrollBoost += (0 - scrollBoost) * 0.06;

        trackStates.forEach((state) => {
            const step = (state.baseSpeed + scrollBoost * 0.025) * dt * state.direction;
            state.pos += step;

            if (state.direction === -1 && state.pos <= -50) {
                state.pos += 50;
            } else if (state.direction === 1 && state.pos >= 0) {
                state.pos -= 50;
            }

            state.el.style.transform = `translate3d(${state.pos}%, 0, 0)`;
        });
    };

    gsap.ticker.add(tick);

    return () => {
        ctx.revert();
        velocityTrigger.kill();
        gsap.ticker.remove(tick);
    };
};
