import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { t } from "./i18n";

gsap.registerPlugin(ScrollTrigger);

export const initContactAndServices = () => {
    const cleanups = [];

    // 1. Магнітні кнопки на десктопі
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
        const magneticEls = [...document.querySelectorAll("[data-magnetic]")];

        const magCleanups = magneticEls.map((el) => {
            const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
            const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });

            const onMove = (event) => {
                const rect = el.getBoundingClientRect();
                const relX = event.clientX - (rect.left + rect.width / 2);
                const relY = event.clientY - (rect.top + rect.height / 2);
                xTo(relX * 0.22);
                yTo(relY * 0.28);
            };

            const onLeave = () => {
                gsap.to(el, {
                    x: 0,
                    y: 0,
                    duration: 0.7,
                    ease: "elastic.out(1, 0.4)",
                    overwrite: "auto",
                });
            };

            el.addEventListener("mousemove", onMove);
            el.addEventListener("mouseleave", onLeave);

            return () => {
                el.removeEventListener("mousemove", onMove);
                el.removeEventListener("mouseleave", onLeave);
            };
        });

        return () => magCleanups.forEach((fn) => fn());
    });

    // 2. Копіювання email в один клік
    const copyBtn = document.querySelector("[data-copy-email]");
    if (copyBtn) {
        const hintEl = copyBtn.querySelector("[data-copy-hint]");
        let resetTimer = null;

        const onCopy = async () => {
            const email = copyBtn.dataset.copyEmail;
            if (!email) return;

            try {
                await navigator.clipboard.writeText(email);
            } catch {
                const input = document.createElement("input");
                input.value = email;
                document.body.appendChild(input);
                input.select();
                document.execCommand("copy");
                document.body.removeChild(input);
            }

            copyBtn.classList.add("is-copied");
            if (hintEl) hintEl.textContent = t("copiedBtn");

            clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
                copyBtn.classList.remove("is-copied");
                if (hintEl) hintEl.textContent = t("copyBtn");
            }, 2200);
        };

        copyBtn.addEventListener("click", onCopy);
        cleanups.push(() => {
            copyBtn.removeEventListener("click", onCopy);
            clearTimeout(resetTimer);
        });
    }

    // 3. GSAP reveal для Contact
    const ctx = gsap.context(() => {
        const contactCard = document.querySelector(".contact-section__card");
        if (contactCard) {
            gsap.fromTo(
                contactCard,
                { autoAlpha: 0, y: 36 },
                {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.75,
                    ease: "power3.out",
                    clearProps: "transform",
                    scrollTrigger: {
                        trigger: contactCard,
                        start: "top 85%",
                        toggleActions: "play none none none",
                    },
                }
            );
        }
    });

    return () => {
        mm.revert();
        ctx.revert();
        cleanups.forEach((fn) => fn());
    };
};
