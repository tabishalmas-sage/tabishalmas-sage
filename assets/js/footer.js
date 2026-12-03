function initFooterSignature() {
  const signature = document.querySelector(".footer-signature");
  const text = signature.querySelector(".signature-text");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const letters = Array.from(text.textContent, (character) => {
    const element = document.createElement("span");
    element.className = "signature-letter";
    element.textContent = character === " " ? "\u00a0" : character;
    return element;
  });
  text.replaceChildren(...letters);
  signature.classList.add("is-ready");

  let pointerX = null;
  let frame = null;

  function paint() {
    frame = null;
    const radius = text.offsetWidth * 0.22;
    const lift = Math.min(20, text.offsetHeight * 0.12);

    letters.forEach((letter) => {
      const distance = pointerX === null ? radius : letter.offsetLeft + letter.offsetWidth / 2 - pointerX;
      const proximity = Math.max(0, 1 - Math.abs(distance) / radius);
      const influence = proximity * proximity * (3 - 2 * proximity);
      letter.style.setProperty("--glow", influence.toFixed(3));
      letter.style.setProperty("--lift", `${motion.matches ? 0 : -Math.sin(influence * Math.PI / 2) * lift}px`);
      letter.style.setProperty("--turn", `${motion.matches ? 0 : (distance / radius) * influence * 7}deg`);
    });
  }

  function schedulePaint() {
    if (frame === null) frame = window.requestAnimationFrame(paint);
  }

  function clearPointer() {
    pointerX = null;
    schedulePaint();
  }

  function movePointer(event) {
    pointerX = event.clientX - text.getBoundingClientRect().left;
    schedulePaint();
  }

  signature.addEventListener("pointermove", movePointer, { passive: true });
  signature.addEventListener("pointerdown", movePointer, { passive: true });
  signature.addEventListener("pointerleave", clearPointer);
  signature.addEventListener("pointercancel", clearPointer);
  signature.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "mouse") clearPointer();
  });
  signature.addEventListener("focus", () => {
    pointerX = text.offsetWidth / 2;
    schedulePaint();
  });
  signature.addEventListener("blur", clearPointer);
  window.addEventListener("resize", clearPointer);
  motion.addEventListener("change", schedulePaint);
}

initFooterSignature();
