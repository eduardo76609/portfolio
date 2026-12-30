(() => {
  const root = document.documentElement;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const screens = $$(".screen");
  const details = $$(".detail");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 900px)");
  const EMAIL = "eduardgomezmuriel@gmail.com";

  /* Preferences */

  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem("portfolio")) || {};
    } catch {
      return {};
    }
  })();

  function save(change) {
    Object.assign(saved, change);
    try {
      localStorage.setItem("portfolio", JSON.stringify(saved));
    } catch {
      // Private browsing can block storage; the choice still applies to this visit.
    }
  }

  /* Language */

  const translatable = [
    ["data-i18n", (el) => el.textContent, (el, text) => (el.textContent = text)],
    ["data-i18n-label", (el) => el.ariaLabel, (el, text) => el.setAttribute("aria-label", text)],
    ["data-i18n-alt", (el) => el.alt, (el, text) => (el.alt = text)],
  ].flatMap(([attribute, read, write]) =>
    $$(`[${attribute}]`).map((el) => {
      const english = read(el);
      const spanish = window.ES?.[el.getAttribute(attribute)] ?? english;
      return (lang) => write(el, lang === "es" ? spanish : english);
    })
  );

  function applyLanguage(lang) {
    root.lang = lang;
    translatable.forEach((write) => write(lang));
    const button = $("#lang");
    button.textContent = lang === "es" ? "EN" : "ES";
    button.lang = lang === "es" ? "en" : "es";
    button.setAttribute("aria-label", lang === "es" ? "Switch to English" : "Cambiar a español");
    updateTitle();
  }

  /* Design and theme */

  function applyLook({ ui = root.dataset.ui, theme = root.dataset.theme }) {
    root.dataset.ui = ui;
    root.dataset.theme = theme;
    $(`.switch input[value="${ui}"]`).checked = true;
    $("#theme").setAttribute("aria-pressed", theme === "dark");
    $('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;
  }

  /* Transitions: css/base.css, material.css and cupertino.css animate by data-motion. */

  let current = null;

  function transition(motion, update) {
    if (!motion || !document.startViewTransition || reducedMotion.matches) {
      update();
      return null;
    }
    root.dataset.motion = motion;
    const view = document.startViewTransition(update);
    view.finished.finally(() => {
      if (current === view) delete root.dataset.motion;
    });
    // A newer transition skips this one, which rejects ready; the update itself still runs.
    view.ready.catch(() => {});
    current = view;
    return view;
  }

  function revealFrom(element, update) {
    const box = element.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const view = transition("reveal", update);
    view?.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(0.3, 0, 0.1, 1)", pseudoElement: "::view-transition-new(root)" }
        )
      )
      .catch(() => {});
  }

  /* Navigation: #skills opens a screen, #mercado-libre opens a job inside Experience. */

  const scrollPositions = new Map();
  let route = parse(location.hash);

  function parse(hash) {
    const id = hash.slice(1);
    if (details.some((detail) => detail.id === id)) return { screen: "experience", job: id };
    return { screen: screens.some((screen) => screen.id === id) ? id : "profile", job: null };
  }

  const keyOf = ({ screen, job }) => job ?? screen;

  function render() {
    // On wide windows the detail pane is always visible, so it needs a default job.
    const job = route.job ?? details[0].id;
    screens.forEach((el) => el.classList.toggle("is-active", el.id === route.screen));
    details.forEach((el) => el.classList.toggle("is-active", el.id === job));
    root.classList.toggle("in-detail", route.job !== null);
    $$(".tab").forEach((el) => setCurrent(el, el.dataset.tab === route.screen, "page"));
    $$(".list-pane .row").forEach((el) => setCurrent(el, el.hash === `#${job}`, "true"));
    updateTitle();
  }

  function setCurrent(el, active, value) {
    if (active) el.setAttribute("aria-current", value);
    else el.removeAttribute("aria-current");
  }

  function updateTitle() {
    const name = "Eduard Gómez";
    const heading = route.job
      ? $(`[id="${route.job}"] h2`).textContent
      : $(`.tab[data-tab="${route.screen}"] .tab-label`).textContent;
    document.title =
      route.screen === "profile" ? `${name}, ${$(".role").textContent}` : `${heading} | ${name}`;
  }

  function motionBetween(from, to) {
    if (from.screen === to.screen && !wide.matches) {
      if (to.job && !from.job) return "push";
      if (from.job && !to.job) return "pop";
    }
    return "tab";
  }

  function navigate(next, { restoreScroll = false, animate = true } = {}) {
    if (keyOf(next) === keyOf(route)) {
      scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
      return;
    }
    const previous = route;
    const motion = motionBetween(previous, next);
    const samePane = wide.matches && previous.screen === next.screen;
    scrollPositions.set(keyOf(previous), scrollY);

    transition(animate && motion, () => {
      route = next;
      render();
      const top = restoreScroll || motion === "pop" ? scrollPositions.get(keyOf(next)) ?? 0 : 0;
      scrollTo({ top, behavior: "instant" });
      if (!samePane) focusHeading();
    });
  }

  function focusHeading() {
    const heading = route.job && !wide.matches ? $(`[id="${route.job}"] h2`) : $(`#${route.screen} h1`);
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const next = parse(link.hash);
    if (keyOf(next) !== keyOf(route)) history.pushState(null, "", link.hash);
    navigate(next);
  });

  addEventListener("popstate", (event) => {
    // The iOS back swipe already animates the page.
    navigate(parse(location.hash), { restoreScroll: true, animate: !event.hasUAVisualTransition });
  });

  /* Controls */

  $$(".switch input").forEach((input) =>
    input.addEventListener("change", () => {
      save({ ui: input.value });
      revealFrom(input.closest("label"), () => applyLook({ ui: input.value }));
    })
  );

  $("#theme").addEventListener("click", (event) => {
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    save({ theme });
    revealFrom(event.currentTarget, () => applyLook({ theme }));
  });

  $("#lang").addEventListener("click", () => {
    const lang = root.lang === "es" ? "en" : "es";
    save({ lang });
    transition("tab", () => applyLanguage(lang));
  });

  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
    if (!saved.theme) applyLook({ theme: event.matches ? "dark" : "light" });
  });

  let toastTimer;
  $("#copy").addEventListener("click", async () => {
    const spanish = root.lang === "es";
    let message = spanish ? "Correo copiado" : "Email copied";
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      message = EMAIL;
    }
    const toast = $(".toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  });

  document.addEventListener("pointerdown", (event) => {
    if (root.dataset.ui !== "material" || reducedMotion.matches) return;
    const target = event.target.closest("a.row, .btn, .icon-btn, .tab, .switch label");
    if (!target) return;
    const surface = target.querySelector(".tab-icon") ?? target;
    const box = surface.getBoundingClientRect();
    const ripple = document.createElement("span");
    const size = Math.hypot(box.width, box.height) * 2;
    ripple.className = "ripple";
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${event.clientX - box.left - size / 2}px;top:${event.clientY - box.top - size / 2}px`;
    ripple.addEventListener("animationend", () => ripple.remove());
    surface.append(ripple);
  });

  // iOS Safari only applies :active styles when a touch listener exists.
  document.addEventListener("touchstart", () => {}, { passive: true });

  addEventListener("scroll", () => root.classList.toggle("is-scrolled", scrollY > 8), { passive: true });

  history.scrollRestoration = "manual";
  render();
  applyLanguage(root.lang);
  applyLook({});
  root.classList.remove("booting");
})();
