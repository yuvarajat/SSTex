const header = document.querySelector(".site-header");
const hero = document.querySelector(".hero");
const menu = document.getElementById("siteNav");
const menuToggle = document.getElementById("menuToggle");
const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const desktop = window.matchMedia("(min-width: 46.01rem)");

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "Close menu" : "Menu";
}

document.documentElement.classList.add("menu-ready");
menuToggle.hidden = false;
menuToggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
header.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});
desktop.addEventListener("change", () => setMenu(false));

function wrapHeadingWords(heading) {
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  let wordIndex = 0;
  for (const node of textNodes) {
    const fragments = node.data.split(/(\s+)/).map((part) => {
      if (!part.trim()) return part;
      const word = document.createElement("span");
      word.className = "reveal-word";
      word.style.setProperty("--word-index", wordIndex++);
      word.textContent = part;
      return word;
    });
    node.replaceWith(...fragments);
  }
}

if (motion.matches && "IntersectionObserver" in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("reveal-pending");
      if (entry.target.hasAttribute("data-word-reveal")) entry.target.classList.add("words-visible");
      reveal.unobserve(entry.target);
    }
  }, { threshold: .1 });
  for (const section of document.querySelectorAll("[data-reveal]")) {
    if (section.getBoundingClientRect().top < window.innerHeight) continue;
    section.classList.add("reveal-pending");
    reveal.observe(section);
  }
  for (const heading of document.querySelectorAll("[data-word-reveal]")) {
    wrapHeadingWords(heading);
    heading.classList.add("reveal-pending");
    reveal.observe(heading);
  }
}

let frame = 0;
function updateScroll() {
  frame = 0;
  const distance = Math.max(0, window.scrollY);
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(1, distance / scrollable) : 0;
  header.style.setProperty("--scroll-progress", progress);
  const imageOffset = motion.matches && desktop.matches ? Math.min(distance * .12, 64) : 0;
  hero?.style.setProperty("--hero-offset", `${imageOffset}px`);
}

function scheduleScroll() {
  if (!frame) frame = requestAnimationFrame(updateScroll);
}

window.addEventListener("scroll", scheduleScroll, { passive: true });
window.addEventListener("resize", scheduleScroll);
motion.addEventListener("change", scheduleScroll);
scheduleScroll();
