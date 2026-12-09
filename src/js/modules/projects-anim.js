import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { t } from "./i18n";
import amcPoster from "../../assets/images/webp/amc-poster.webp";
import cargoPoster from "../../assets/images/webp/cargo-poster.webp";
import incitePoster from "../../assets/images/webp/incite-poster.webp";
import rymasozaPoster from "../../assets/images/webp/rymasoza-poster.webp";
import romanroyssPoster from "../../assets/images/webp/romanroyss-poster.webp";
import averitesPoster from "../../assets/images/webp/averites-poster.webp";
import gutdeutschPoster from "../../assets/images/webp/gutdeutsch-poster.webp";
import familybudPoster from "../../assets/images/webp/familybud-poster.webp";
import auraresidentPoster from "../../assets/images/webp/auraresident-poster.webp";
import altberthaPoster from "../../assets/images/webp/altbertha-poster.webp";
import performaxPoster from "../../assets/images/webp/performax-poster.webp";
import harvestafoodsPoster from "../../assets/images/webp/harvestafoods-poster.webp";
import pentarmpoolsPoster from "../../assets/images/webp/pentarmpools-poster.webp";

gsap.registerPlugin(ScrollTrigger);

const PREVIEW_MAP = {
    "/src/assets/images/webp/amc-poster.webp": amcPoster,
    "/src/assets/images/webp/cargo-poster.webp": cargoPoster,
    "/src/assets/images/webp/incite-poster.webp": incitePoster,
    "/src/assets/images/webp/rymasoza-poster.webp": rymasozaPoster,
    "/src/assets/images/webp/romanroyss-poster.webp": romanroyssPoster,
    "/src/assets/images/webp/averites-poster.webp": averitesPoster,
    "/src/assets/images/webp/gutdeutsch-poster.webp": gutdeutschPoster,
    "/src/assets/images/webp/familybud-poster.webp": familybudPoster,
    "/src/assets/images/webp/auraresident-poster.webp": auraresidentPoster,
    "/src/assets/images/webp/altbertha-poster.webp": altberthaPoster,
    "/src/assets/images/webp/performax-poster.webp": performaxPoster,
    "/src/assets/images/webp/harvestafoods-poster.webp": harvestafoodsPoster,
    "/src/assets/images/webp/pentarmpools-poster.webp": pentarmpoolsPoster,
};

const initProjectsArchive = (section) => {
    const archive = section.querySelector(".projects-archive");
    if (!archive) return () => {};

    const filters = archive.querySelectorAll(".projects-archive__filter");
    const items = [...archive.querySelectorAll(".projects-archive__item")];
    const countEl = archive.querySelector("[data-archive-count]");
    const actionsEl = archive.querySelector("[data-archive-actions]");
    const moreBtn = archive.querySelector("[data-archive-more]");
    const preview = archive.querySelector(".projects-archive__preview");
    const previewImg = archive.querySelector(".projects-archive__preview-img");
    const list = archive.querySelector(".projects-archive__list");

    const STEP = 4;
    let activeFilter = "all";
    let visibleLimit = STEP;

    const cleanups = [];

    const renderArchive = (animateFromIndex = -1) => {
        const matched = items.filter((row) => {
            const categories = (row.dataset.category || "").split(" ");
            return activeFilter === "all" || categories.includes(activeFilter);
        });

        const newlyRevealed = [];

        items.forEach((row) => {
            const matchIdx = matched.indexOf(row);
            const isVisible = matchIdx !== -1 && matchIdx < visibleLimit;
            row.classList.toggle("is-hidden", !isVisible);

            if (isVisible && animateFromIndex >= 0 && matchIdx >= animateFromIndex) {
                newlyRevealed.push(row);
            }
        });

        if (countEl) {
            countEl.textContent = String(matched.length).padStart(2, "0");
        }

        if (actionsEl && moreBtn) {
            if (matched.length <= STEP) {
                actionsEl.hidden = true;
            } else {
                actionsEl.hidden = false;
                const remaining = matched.length - visibleLimit;
                moreBtn.textContent = remaining > 0 ? `${t("showMore")} (+${remaining})` : t("showLess");
            }
        }

        if (newlyRevealed.length) {
            gsap.fromTo(
                newlyRevealed,
                { autoAlpha: 0, y: 18 },
                {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.4,
                    stagger: 0.06,
                    ease: "power2.out",
                    clearProps: "opacity,visibility,transform",
                }
            );
        }

        ScrollTrigger.refresh();
    };

    // Фільтрація архіву проєктів
    filters.forEach((btn) => {
        const onFilterClick = () => {
            activeFilter = btn.dataset.filter || "all";
            visibleLimit = STEP;

            filters.forEach((item) => {
                const isActive = item === btn;
                item.classList.toggle("is-active", isActive);
                item.setAttribute("aria-selected", String(isActive));
            });

            renderArchive();
        };

        btn.addEventListener("click", onFilterClick);
        cleanups.push(() => btn.removeEventListener("click", onFilterClick));
    });

    // Кнопка Show more / Show less
    if (moreBtn) {
        const onMoreClick = () => {
            const matchedCount = items.filter((row) => {
                const categories = (row.dataset.category || "").split(" ");
                return activeFilter === "all" || categories.includes(activeFilter);
            }).length;

            if (visibleLimit < matchedCount) {
                const prevLimit = visibleLimit;
                visibleLimit += STEP;
                renderArchive(prevLimit);
            } else {
                visibleLimit = STEP;
                renderArchive();
            }
        };

        moreBtn.addEventListener("click", onMoreClick);
        cleanups.push(() => moreBtn.removeEventListener("click", onMoreClick));
    }

    renderArchive();

    const onLangChange = () => renderArchive();
    window.addEventListener("onLanguageChange", onLangChange);
    cleanups.push(() => window.removeEventListener("onLanguageChange", onLangChange));

    // Плаваюче прев'ю за курсором на десктопі
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
        if (!preview || !previewImg || !list) return () => {};

        gsap.set(preview, {
            xPercent: 0,
            yPercent: -50,
            scale: 0.9,
            autoAlpha: 0,
        });

        const xTo = gsap.quickTo(preview, "x", { duration: 0.35, ease: "power3.out" });
        const yTo = gsap.quickTo(preview, "y", { duration: 0.35, ease: "power3.out" });

        const showPreview = (event) => {
            xTo(event.clientX + 28);
            yTo(event.clientY);
            gsap.to(preview, {
                autoAlpha: 1,
                scale: 1,
                duration: 0.28,
                ease: "power2.out",
                overwrite: "auto",
            });
        };

        const hidePreview = () => {
            gsap.to(preview, {
                autoAlpha: 0,
                scale: 0.9,
                duration: 0.22,
                ease: "power2.in",
                overwrite: "auto",
            });
        };

        const onMouseMove = (event) => {
            xTo(event.clientX + 28);
            yTo(event.clientY);
        };

        list.addEventListener("mousemove", onMouseMove);
        list.addEventListener("mouseleave", hidePreview);

        const rowCleanups = items.map((row) => {
            const onEnter = (event) => {
                const rawSrc = row.dataset.preview;
                const src = PREVIEW_MAP[rawSrc] || rawSrc;
                if (src && previewImg.getAttribute("src") !== src) {
                    previewImg.setAttribute("src", src);
                }
                showPreview(event);
            };

            row.addEventListener("mouseenter", onEnter);
            return () => row.removeEventListener("mouseenter", onEnter);
        });

        return () => {
            list.removeEventListener("mousemove", onMouseMove);
            list.removeEventListener("mouseleave", hidePreview);
            rowCleanups.forEach((fn) => fn());
        };
    });

    return () => {
        cleanups.forEach((fn) => fn());
        mm.revert();
    };
};

export const initProjectsAnimation = () => {
    const section = document.querySelector(".projects-section");

    if (!section) return () => {};

    const cards = gsap.utils.toArray(".project-card", section);

    if (!cards.length) return () => {};

    const mm = gsap.matchMedia();

    // ПК: масштабування sticky-карток під час скролу
    mm.add("(min-width: 768px)", () => {
        cards.forEach((card, index) => {
            const nextCard = cards[index + 1];

            if (nextCard) {
                gsap.fromTo(
                    card,
                    { scale: 1 },
                    {
                        scale: 0.92,
                        ease: "none",
                        scrollTrigger: {
                            trigger: nextCard,
                            start: "top 80%",
                            end: "top 20%",
                            scrub: 0.6,
                        },
                    }
                );
            }
        });
    });

    // Мобілка: плавна поява карток при скролі
    mm.add("(max-width: 767px)", () => {
        cards.forEach((card) => {
            gsap.fromTo(
                card,
                {
                    y: 50,
                    scale: 0.94,
                    opacity: 0.4,
                },
                {
                    y: 0,
                    scale: 1,
                    opacity: 1,
                    ease: "none",
                    scrollTrigger: {
                        trigger: card,
                        start: "top 95%",
                        end: "top 45%",
                        scrub: true,
                    },
                }
            );
        });
    });

    const cleanupArchive = initProjectsArchive(section);

    return () => {
        mm.revert();
        cleanupArchive();
    };
};
