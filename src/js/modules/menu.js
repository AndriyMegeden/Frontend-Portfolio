import gsap from 'gsap';

export function initMenu() {
    const menu = document.querySelector('.menu');
    const menuButton = document.querySelector('.header__menu-button');
    const menuLinks = document.querySelectorAll('.menu__nav a');

    if (!menu || !menuButton) return;

    let isOpen = false;

    gsap.set(menu, {
        autoAlpha: 0,
        yPercent: -100,
    });

    gsap.set(menuLinks, {
        y: 40,
        autoAlpha: 0,
    });

    const openMenu = () => {
        isOpen = true;

        menuButton.setAttribute('aria-expanded', 'true');
        menuButton.setAttribute('aria-label', 'Close menu');

        document.body.classList.add('menu-open');

        const tl = gsap.timeline();

        tl.to(menu, {
            autoAlpha: 1,
            yPercent: 0,
            duration: 0.7,
            ease: 'power3.out',
        })
            .to(menuLinks, {
                y: 0,
                autoAlpha: 1,
                duration: 0.6,
                stagger: 0.08,
                ease: 'power3.out',
            }, '-=0.35');
    };

    const closeMenu = () => {
        isOpen = false;

        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open menu');

        document.body.classList.remove('menu-open');

        gsap.timeline()
            .to(menuLinks, {
                y: 20,
                autoAlpha: 0,
                duration: 0.3,
                stagger: 0.04,
                ease: 'power2.in',
            })
            .to(menu, {
                autoAlpha: 0,
                yPercent: -100,
                duration: 0.5,
                ease: 'power3.inOut',
            });
    };

    menuButton.addEventListener('click', () => {
        isOpen ? closeMenu() : openMenu();
    });

    menuLinks.forEach((link) => {
        link.addEventListener('click', () => {
            if (isOpen) {
                closeMenu();
            }
        });
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth >= 768 && isOpen) {
            closeMenu();
        }
    });
}