export function initTheme() {
  // Thème jour / nuit : on touche ou on fait glisser. Le choix est gardé sur l'appareil ;
  // sans choix, on suit le réglage du téléphone.
  const root = document.documentElement,
    sw = document.getElementById("theme");
  const night = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () =>
    root.dataset.theme ? root.dataset.theme === "dark" : night.matches;
  const sync = () => {
    sw.style.setProperty("--t", +isDark());
    sw.setAttribute("aria-checked", isDark());
  };
  function setTheme(dark) {
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
    if (dark === isDark()) return sync();
    const apply = () => {
      root.dataset.theme = dark ? "dark" : "light";
      sync();
    };
    if (
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      return apply();
    const b = sw.getBoundingClientRect(),
      x = b.left + b.width / 2,
      y = b.top + b.height / 2;
    const R = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    root.classList.add("theming");
    const vt = document.startViewTransition(apply);
    vt.ready
      .then(() =>
        root.animate(
          {
            clipPath: [
              `circle(0 at ${x}px ${y}px)`,
              `circle(${R}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 620,
            easing: "cubic-bezier(.4,0,.2,1)",
            pseudoElement: "::view-transition-new(root)",
          },
        ),
      )
      .catch(() => {});
    vt.finished.finally(() => root.classList.remove("theming"));
  }
  let grab = null,
    dragged = false;
  sw.addEventListener("pointerdown", (e) => {
    grab = { x: e.clientX, t: +isDark() };
    dragged = false;
    sw.setPointerCapture(e.pointerId);
  });
  sw.addEventListener("pointermove", (e) => {
    if (!grab) return;
    const dx = e.clientX - grab.x;
    if (!dragged && Math.abs(dx) < 5) return;
    dragged = true;
    sw.classList.add("drag");
    grab.now = Math.min(1, Math.max(0, grab.t + dx / 40));
    sw.style.setProperty("--t", grab.now);
  });
  const drop = (e) => {
    if (!grab) return;
    const t = grab.now;
    grab = null;
    sw.classList.remove("drag");
    if (!dragged) return;
    if (e.type === "pointerup") setTheme(t > 0.5);
    else sync();
  };
  sw.addEventListener("pointerup", drop);
  sw.addEventListener("pointercancel", drop);
  sw.addEventListener("click", () => {
    if (dragged) dragged = false;
    else setTheme(!isDark());
  });
  try {
    const t = localStorage.getItem("theme");
    if (t === "dark" || t === "light") root.dataset.theme = t;
  } catch {}
  sync();
  night.addEventListener("change", sync);
  const themeWatch = new MutationObserver(sync);
  themeWatch.observe(root, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}
