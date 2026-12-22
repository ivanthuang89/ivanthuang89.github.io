// Keep links from the original single-page portfolio working.
const oldPages = new Map([
  ["#morpheus", "/morpheus/"],
  ["#aiworkflows", "/ai-workflows/"],
  ["#ai-workflows", "/ai-workflows/"],
  ["#modeling", "/transformation/"],
  ["#transformation", "/transformation/"],
  ["#resume", "/resume/"],
]);
function followOldLink() {
  const target = oldPages.get(location.hash.toLowerCase());
  if (target && document.body.classList.contains("home")) {
    location.replace(target + location.search);
  }
}
followOldLink();
window.addEventListener("hashchange", followOldLink);

const menu = document.querySelector("#menu");
const nav = document.querySelector("#navigation");
function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  nav.classList.toggle("open", open);
}
menu.addEventListener("click", () => {
  const open = !nav.classList.contains("open");
  setMenu(open);
  if (open) nav.querySelector("a").focus();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
function dismiss(event) {
  if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
}
document.addEventListener("click", dismiss);
document.addEventListener("focusin", dismiss);
nav.addEventListener("click", () => setMenu(false));
window.addEventListener("pageshow", () => setMenu(false));
document.querySelector("#print")?.addEventListener("click", () => window.print());

// Animate only when revealed. The content is readable without JS and when printing.
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("appeared");
        observer.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}
