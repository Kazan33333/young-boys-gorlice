
let rotation = 0;
let velocity = 0;
let hovering = false;
let raf = null;
let lastFrameTime = 0;

const MAX_SPEED = 3.5;
const ACCEL = 0.12;
const SPRING = 0.004;
const DAMPING = 0.98;

const BASE_FRAME_TIME = 1000 / 60;
const MAX_DELTA_TIME = 50;

function startAnimation() {
    if (!raf) {
        lastFrameTime = 0;
        raf = requestAnimationFrame(animate);
    }
}

function animate(timestamp) {
    const logo = document.getElementById("logo-brand");

    if (!logo) {
        raf = null;
        lastFrameTime = 0;
        return;
    }

    const deltaTime = lastFrameTime === 0
        ? BASE_FRAME_TIME
        : Math.min(timestamp - lastFrameTime, MAX_DELTA_TIME);

    lastFrameTime = timestamp;

    const frameScale = deltaTime / BASE_FRAME_TIME;

    if (hovering) {
        velocity = Math.min(
            velocity + ACCEL * frameScale,
            MAX_SPEED
        );
    } else {
        const target = Math.round(rotation / 360) * 360;
        const distance = target - rotation;

        velocity += distance * SPRING * frameScale;
        velocity *= Math.pow(DAMPING, frameScale);
    }

    rotation += velocity * frameScale;

    logo.style.transform = `rotate(${rotation}deg)`;

    if (
        !hovering &&
        Math.abs(velocity) < 0.01 &&
        Math.abs(rotation % 360) < 0.5
    ) {
        rotation = 0;
        velocity = 0;

        logo.style.transform = "rotate(0deg)";

        cancelAnimationFrame(raf);
        raf = null;
        lastFrameTime = 0;
        return;
    }

    raf = requestAnimationFrame(animate);
}

// KOMPUTER – najechanie kursorem.
document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    if (!(event.target instanceof Element)) return;

    const logo = event.target.closest("#logo-brand");
    if (!logo) return;

    if (
        event.relatedTarget instanceof Node &&
        logo.contains(event.relatedTarget)
    ) {
        return;
    }

    hovering = true;
    startAnimation();
});

// KOMPUTER – opuszczenie herbu.
document.addEventListener("pointerout", (event) => {
    if (event.pointerType === "touch") return;
    if (!(event.target instanceof Element)) return;

    const logo = event.target.closest("#logo-brand");
    if (!logo) return;

    if (
        event.relatedTarget instanceof Node &&
        logo.contains(event.relatedTarget)
    ) {
        return;
    }

    hovering = false;
});

// TELEFON – dotknięcie herbu przełącza obracanie.
document.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch") return;
    if (!(event.target instanceof Element)) return;

    const logo = event.target.closest("#logo-brand");
    if (!logo) return;

    hovering = !hovering;

    if (hovering) {
        startAnimation();
    }
});
