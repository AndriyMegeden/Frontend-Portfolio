import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const initSkillsAnimation = () => {
    const arena = document.querySelector("[data-physics-arena]");
    const stage = arena?.querySelector("[data-physics-stage]");
    const resetBtn = arena?.querySelector("[data-physics-reset]");
    if (!arena || !stage) return () => {};

    const pillEls = [...stage.querySelectorAll("[data-pill]")];
    if (!pillEls.length) return () => {};

    let stageW = stage.clientWidth;
    let stageH = stage.clientHeight;
    let started = false;
    let rafId = null;

    const GRAVITY = 0.55;
    const BOUNCE = 0.32;
    const AIR_DAMPING = 0.985;
    const FLOOR_FRICTION = 0.86;
    const SLEEP_FRAMES_THRESHOLD = 18;

    const bodies = pillEls.map((el) => ({
        el,
        w: el.offsetWidth,
        h: el.offsetHeight,
        x: 0,
        y: -150,
        vx: 0,
        vy: 0,
        angle: 0,
        va: 0,
        dragging: false,
        active: false,
        asleep: false,
        stillFrames: 0,
    }));

    const wakeAll = () => {
        bodies.forEach((b) => {
            b.asleep = false;
            b.stillFrames = 0;
        });
    };

    const clampToBounds = (b) => {
        const halfW = b.w / 2;
        const halfH = b.h / 2;

        if (b.x - halfW < 0) {
            b.x = halfW;
            if (b.vx < 0) b.vx = Math.abs(b.vx) > 1.2 ? -b.vx * BOUNCE : 0;
        } else if (b.x + halfW > stageW) {
            b.x = stageW - halfW;
            if (b.vx > 0) b.vx = Math.abs(b.vx) > 1.2 ? -b.vx * BOUNCE : 0;
        }

        if (b.y + halfH > stageH) {
            b.y = stageH - halfH;
            if (b.vy > 1.8) {
                b.vy = -b.vy * BOUNCE;
            } else {
                b.vy = 0;
            }
            b.vx *= FLOOR_FRICTION;
            b.va *= 0.8;
            b.angle *= 0.94;
        }

        if (b.y - halfH < 0 && b.vy < 0 && b.y > -halfH) {
            b.y = halfH;
            b.vy = Math.abs(b.vy) > 1.2 ? -b.vy * BOUNCE : 0;
        }
    };

    const measure = () => {
        stageW = stage.clientWidth;
        stageH = stage.clientHeight;
        wakeAll();
        bodies.forEach((b) => {
            b.w = b.el.offsetWidth;
            b.h = b.el.offsetHeight;
            b.x = Math.max(b.w / 2, Math.min(stageW - b.w / 2, b.x));
            b.y = Math.min(stageH - b.h / 2, b.y);
        });
    };

    const spawnPills = () => {
        stageW = stage.clientWidth;
        stageH = stage.clientHeight;

        bodies.forEach((b, idx) => {
            b.w = b.el.offsetWidth;
            b.h = b.el.offsetHeight;
            const margin = b.w / 2 + 8;
            const span = Math.max(10, stageW - margin * 2);

            b.x = margin + Math.random() * span;
            b.y = -b.h - idx * 38 - Math.random() * 24;
            b.vx = (Math.random() - 0.5) * 3;
            b.vy = 1.2 + Math.random() * 1.5;
            b.angle = (Math.random() - 0.5) * 0.35;
            b.va = (Math.random() - 0.5) * 0.03;
            b.dragging = false;
            b.active = true;
            b.asleep = false;
            b.stillFrames = 0;
        });
    };

    const resolveCollisions = () => {
        for (let i = 0; i < bodies.length; i += 1) {
            const a = bodies[i];
            if (!a.active) continue;

            for (let j = i + 1; j < bodies.length; j += 1) {
                const b = bodies[j];
                if (!b.active) continue;
                if (a.asleep && b.asleep) continue;

                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const overlapX = (a.w + b.w) * 0.49 - Math.abs(dx);
                const overlapY = (a.h + b.h) * 0.49 - Math.abs(dy);

                if (overlapX > 0 && overlapY > 0) {
                    if (overlapX < overlapY) {
                        const sign = dx >= 0 ? 1 : -1;
                        const aFixed = a.dragging || a.asleep;
                        const bFixed = b.dragging || b.asleep;

                        if (!aFixed && !bFixed) {
                            a.x -= sign * overlapX * 0.5;
                            b.x += sign * overlapX * 0.5;
                        } else if (!aFixed) {
                            a.x -= sign * overlapX;
                        } else if (!bFixed) {
                            b.x += sign * overlapX;
                        }

                        const relVx = b.vx - a.vx;
                        if (relVx * sign < 0) {
                            const impulse = Math.abs(relVx) > 1.4 ? relVx * 0.5 : relVx * 0.5;
                            if (!aFixed) a.vx += impulse;
                            if (!bFixed) b.vx -= impulse;
                        }
                    } else {
                        const sign = dy >= 0 ? 1 : -1;
                        const aFixed = a.dragging || a.asleep;
                        const bFixed = b.dragging || b.asleep;

                        if (!aFixed && !bFixed) {
                            a.y -= sign * overlapY * 0.5;
                            b.y += sign * overlapY * 0.5;
                        } else if (!aFixed) {
                            a.y -= sign * overlapY;
                        } else if (!bFixed) {
                            b.y += sign * overlapY;
                        }

                        const relVy = b.vy - a.vy;
                        if (relVy * sign < 0) {
                            if (Math.abs(relVy) > 1.8) {
                                const impulse = relVy * 0.45;
                                if (!aFixed) a.vy += impulse;
                                if (!bFixed) b.vy -= impulse;
                            } else {
                                // М'яке приземлення без підстрибування
                                if (!aFixed && sign > 0) a.vy = 0;
                                if (!bFixed && sign < 0) b.vy = 0;
                                if (!aFixed) a.vx *= FLOOR_FRICTION;
                                if (!bFixed) b.vx *= FLOOR_FRICTION;
                            }
                        }
                    }
                }
            }
        }
    };

    const step = () => {
        bodies.forEach((b) => {
            if (!b.active || b.dragging || b.asleep) return;

            const prevX = b.x;
            const prevY = b.y;

            b.vy += GRAVITY;
            b.vx *= AIR_DAMPING;
            b.vy *= AIR_DAMPING;
            b.va *= 0.9;

            b.x += b.vx;
            b.y += b.vy;
            b.angle = Math.max(-0.45, Math.min(0.45, b.angle + b.va));

            clampToBounds(b);

            b._prevX = prevX;
            b._prevY = prevY;
        });

        for (let iter = 0; iter < 4; iter += 1) {
            resolveCollisions();
            bodies.forEach((b) => {
                if (b.active && !b.dragging && !b.asleep) {
                    clampToBounds(b);
                }
            });
        }

        // Перевірка на засинання (щоб після падіння не було жодного тремтіння)
        bodies.forEach((b) => {
            if (!b.active || b.dragging || b.asleep) return;

            const moved = Math.hypot(b.x - (b._prevX ?? b.x), b.y - (b._prevY ?? b.y));
            const speed = Math.hypot(b.vx, b.vy);
            const insideArena = b.y > b.h / 2;

            if (insideArena && moved < 0.35 && speed < 0.6) {
                b.stillFrames += 1;
                if (b.stillFrames >= SLEEP_FRAMES_THRESHOLD) {
                    b.vx = 0;
                    b.vy = 0;
                    b.va = 0;
                    b.asleep = true;
                }
            } else {
                b.stillFrames = 0;
            }
        });

        bodies.forEach((b) => {
            const tx = b.x - b.w / 2;
            const ty = b.y - b.h / 2;
            b.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${b.angle.toFixed(3)}rad)`;
        });

        rafId = requestAnimationFrame(step);
    };

    const startPhysics = () => {
        if (started) return;
        started = true;
        spawnPills();
        rafId = requestAnimationFrame(step);
    };

    // Drag & Throw (миша + тач)
    let activeBody = null;
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const getStageCoords = (event) => {
        const rect = stage.getBoundingClientRect();
        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        };
    };

    const cleanups = [];

    bodies.forEach((body) => {
        const onPointerDown = (event) => {
            event.preventDefault();
            body.el.setPointerCapture(event.pointerId);

            wakeAll();
            const pt = getStageCoords(event);
            activeBody = body;
            body.dragging = true;
            body.vx = 0;
            body.vy = 0;
            pointerOffsetX = body.x - pt.x;
            pointerOffsetY = body.y - pt.y;
            lastPointerX = pt.x;
            lastPointerY = pt.y;
        };

        const onPointerMove = (event) => {
            if (activeBody !== body) return;
            const pt = getStageCoords(event);

            const nextX = pt.x + pointerOffsetX;
            const nextY = pt.y + pointerOffsetY;

            body.vx = Math.max(-22, Math.min(22, (pt.x - lastPointerX) * 1.15));
            body.vy = Math.max(-22, Math.min(22, (pt.y - lastPointerY) * 1.15));
            body.va = body.vx * 0.008;

            body.x = Math.max(body.w / 2, Math.min(stageW - body.w / 2, nextX));
            body.y = Math.max(body.h / 2, Math.min(stageH - body.h / 2, nextY));

            lastPointerX = pt.x;
            lastPointerY = pt.y;
        };

        const onPointerUp = (event) => {
            if (activeBody !== body) return;
            if (body.el.hasPointerCapture(event.pointerId)) {
                body.el.releasePointerCapture(event.pointerId);
            }
            body.dragging = false;
            activeBody = null;
            wakeAll();
        };

        body.el.addEventListener("pointerdown", onPointerDown);
        body.el.addEventListener("pointermove", onPointerMove);
        body.el.addEventListener("pointerup", onPointerUp);
        body.el.addEventListener("pointercancel", onPointerUp);

        cleanups.push(() => {
            body.el.removeEventListener("pointerdown", onPointerDown);
            body.el.removeEventListener("pointermove", onPointerMove);
            body.el.removeEventListener("pointerup", onPointerUp);
            body.el.removeEventListener("pointercancel", onPointerUp);
        });
    });

    if (resetBtn) {
        const onReset = () => {
            if (!started) {
                startPhysics();
            } else {
                spawnPills();
            }
        };
        resetBtn.addEventListener("click", onReset);
        cleanups.push(() => resetBtn.removeEventListener("click", onReset));
    }

    const onResize = () => {
        if (started) measure();
    };
    window.addEventListener("resize", onResize);
    cleanups.push(() => window.removeEventListener("resize", onResize));

    const trigger = ScrollTrigger.create({
        trigger: arena,
        start: "top 82%",
        onEnter: startPhysics,
    });

    return () => {
        trigger.kill();
        if (rafId) cancelAnimationFrame(rafId);
        cleanups.forEach((fn) => fn());
    };
};
