
export function lockScrollAtStep({
                                           getProgressByStep,
                                           getScrollYByProgress,
                                           debug = false,
                                       } = {}) {
    let isLocked = false;

    const log = (...args) => {
        if (!debug) return;
        console.log('[step-scroll-lock]', ...args);
    };

    const preventScroll = (event) => {
        if (!isLocked) return;

        event.preventDefault();
        event.stopPropagation();
    };

    const lock = ({ step, direction, scrollTrigger }) => {
        if (!scrollTrigger || !getProgressByStep || !getScrollYByProgress) return;

        isLocked = true;

        const progress = getProgressByStep(step, direction);
        const y = getScrollYByProgress(progress, scrollTrigger);

        window.lenis?.scrollTo(y, {
            immediate: true,
            force: true,
        });

        window.scrollTo(0, y);

        log('locked', {
            step,
            progress: progress.toFixed(3),
            y: Math.round(y),
        });
    };

    const unlock = () => {
        isLocked = false;
        log('unlocked');
    };

    const destroy = () => {
        unlock();

        window.removeEventListener('wheel', preventScroll, true);
        window.removeEventListener('touchmove', preventScroll, true);
    };

    window.addEventListener('wheel', preventScroll, {
        passive: false,
        capture: true,
    });

    window.addEventListener('touchmove', preventScroll, {
        passive: false,
        capture: true,
    });

    return {
        lock,
        unlock,
        destroy,
        get isLocked() {
            return isLocked;
        },
    };
}
