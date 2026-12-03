const progressBar = document.querySelector(".scroll-progress");
const progressLabel = document.getElementById("scroll-percent");
const navLinks = [...document.querySelectorAll(".dock-links a")];
const sections = navLinks.map((link) => document.querySelector(link.hash));
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const footerSignature = document.querySelector(".footer-signature");

document.getElementById("year").textContent = new Date().getFullYear();

let scrollFrame = null;

function updateScroll() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0
    ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
    : 0;

  progressBar.style.transform = `scaleX(${progress})`;
  progressLabel.textContent = `${Math.round(progress * 100)}%`;
  const footerOverlap = Math.max(0, window.innerHeight - footerSignature.getBoundingClientRect().top);
  document.documentElement.style.setProperty("--footer-lift", `${Math.ceil(footerOverlap)}px`);

  let activeIndex = -1;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) {
      activeIndex = index;
    }
  });

  if (progress === 1 && scrollableHeight > 0) {
    activeIndex = sections.length - 1;
  }

  navLinks.forEach((link, index) => {
    if (index === activeIndex) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  scrollFrame = null;
}

function scheduleScrollUpdate() {
  if (scrollFrame === null) {
    scrollFrame = window.requestAnimationFrame(updateScroll);
  }
}

window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
window.addEventListener("resize", scheduleScrollUpdate);
window.addEventListener("load", scheduleScrollUpdate);
updateScroll();

// Content stays visible when JavaScript or motion effects are unavailable.
if ("IntersectionObserver" in window && "animate" in Element.prototype) {
  const activeAnimations = new Set();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      if (motionPreference.matches) return;

      const animation = entry.target.animate(
        [
          { opacity: 0, transform: "translateY(38px) scale(.98)" },
          { opacity: 1, transform: "translateY(0) scale(1)" },
        ],
        {
          duration: 950,
          delay: entry.target.matches(".skill-card, .principle, .cert")
            ? ([...entry.target.parentElement.children].indexOf(entry.target) % 4) * 100
            : 0,
          easing: "cubic-bezier(.2, .7, .2, 1)",
          fill: "backwards",
        },
      );
      activeAnimations.add(animation);
      animation.onfinish = animation.oncancel = () => activeAnimations.delete(animation);
    });
  }, { threshold: 0.08 });

  document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));

  motionPreference.addEventListener("change", (event) => {
    if (event.matches) activeAnimations.forEach((animation) => animation.cancel());
  });
}
