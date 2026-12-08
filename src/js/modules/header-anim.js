import gsap from "gsap";

export const initHeaderScroll = () => {
    const header = document.querySelector(".header");

    if (!header) return () => {};

    let lastScrollY = window.scrollY;

    gsap.set(header, {
        yPercent: 0,
    });

    const handleScroll = () => {
        const currentScrollY = window.scrollY;

        if (currentScrollY <= 10) {
            gsap.to(header, {
                yPercent: 0,
                duration: 0.5,
                ease: "power2.out",
                overwrite: true,
            });
        } else if (currentScrollY > lastScrollY) {
            gsap.to(header, {
                yPercent: -100,
                duration: 0.5,
                ease: "power2.out",
                overwrite: true,
            });
        } else if (currentScrollY < lastScrollY) {
            gsap.to(header, {
                yPercent: 0,
                duration: 0.5,
                ease: "power2.out",
                overwrite: true,
            });
        }

        lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, {
        passive: true,
    });

    return () => {
        window.removeEventListener("scroll", handleScroll);
        gsap.killTweensOf(header);
    };
};