(() => {
  const scenes = [
    ["walk", "Maya", "Home office", "Walk between meetings.", "Make time for a few extra steps at your desk.", "Explore walking pads", "walking-pad", 1084, 700],
    ["run", "Jules", "By the window", "Run on your own time.", "Set your pace indoors, whatever the forecast.", "Explore treadmills", "treadmills", 1280, 1025],
    ["row", "Maya", "Living room", "Row before the coffee.", "Set aside a corner for your next rowing session.", "Explore rowing machines", "rowing-machines", 688, 551],
    ["ride", "Iris", "Window corner", "Ride through any weather.", "Take a short spin or settle into a longer ride.", "Explore exercise bikes", "exercise-bikes", 688, 551],
    ["lift", "Jules", "Home gym", "Build a strength corner.", "Make space for your strength routine.", "Explore strength", "strength", 690, 551],
    ["reset", "Iris", "Any corner", "Move in the in-between.", "Find compact equipment for short breaks in the day.", "Explore essentials", "others", 354, 354],
  ].map(([id, athlete, place, title, description, cta, collection, width, height]) =>
    ({ id, athlete, place, title, description, cta, collection, width, height }));

  const screens = [...document.querySelectorAll("[data-screen]")];
  const headLinks = [...document.querySelectorAll(".site-head a[href^='#']")];
  const theater = document.getElementById("theater");
  const rail = document.querySelector(".word-rail");
  const words = [...rail.children];
  const homeWords = document.querySelector(".home-words");
  const stops = [...document.querySelectorAll(".track-stop")];
  const nav = [...document.querySelectorAll("[data-chapter]")];
  const footer = document.querySelector(".site-foot");
  const mobileMenu = document.querySelector(".mobile-menu");
  history.scrollRestoration = "manual";
  const fallback = theater.querySelector(".stage-fallback img");
  const status = document.getElementById("chapter-status");
  const fields = Object.fromEntries(["person", "place", "heading", "desc", "link"].map(key =>
    [key, document.getElementById("scene-" + key)]));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let stage;
  let view = "";
  let active = -1;
  let offsets = [];
  let frame = 0;
  let navigationTarget = null;

  function showFallback(scene) {
    fallback.src = "assets/" + (scene ? scene.id : "hero") + ".webp";
    fallback.width = scene?.width ?? 1376;
    fallback.height = scene?.height ?? 1102;
  }

  function selectChapter(index) {
    if (active === index) return;
    active = index;
    const scene = scenes[index];
    document.body.dataset.scene = scene.id;
    theater.dataset.athlete = scene.athlete;
    fields.person.textContent = scene.athlete;
    fields.place.textContent = scene.place;
    fields.heading.textContent = scene.title;
    fields.desc.textContent = scene.description;
    fields.link.firstChild.nodeValue = scene.cta + " ";
    fields.link.href = "https://merachfit.com/collections/" + scene.collection;
    words.forEach((word, position) => word.classList.toggle("is-active", position === index));
    nav.forEach((button, position) => {
      if (position === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    if (theater.dataset.engine !== "webgl") showFallback(scene);
    stage?.setScene(scene.id);
    status.textContent = scene.place + ". " + scene.cta + ".";
    const hash = "#rooms-" + scene.id;
    if (navigationTarget === null && location.hash !== hash) history.replaceState(null, "", hash);
  }

  function updateTrack() {
    frame = 0;
    if (view !== "rooms" || !offsets.length) return;
    const y = scrollY;
    const next = offsets.findIndex(offset => offset > y);
    const right = next === -1 ? offsets.length - 1 : next;
    const left = Math.max(0, right - 1);
    const length = Math.max(1, offsets[right] - offsets[left]);
    const position = left + Math.min(1, Math.max(0, (y - offsets[left]) / length));
    const index = Math.round(position);
    if (index === navigationTarget) navigationTarget = null;
    const wordPosition = motion.matches ? index : position;
    words.forEach((word, offset) => word.style.setProperty("--offset", (offset - wordPosition).toFixed(3)));
    rail.style.setProperty("--progress", position / (scenes.length - 1));
    stage?.setScrollProgress(position);
    selectChapter(index);
  }

  function requestUpdate() {
    if (!frame && view === "rooms") frame = requestAnimationFrame(updateTrack);
  }

  function measure() {
    offsets = stops.map(stop => stop.getBoundingClientRect().top + scrollY);
  }

  function scrollToChapter(index, smooth) {
    navigationTarget = index;
    window.scrollTo({
      top: offsets[index],
      behavior: smooth && !motion.matches ? "smooth" : "instant",
    });
    if (!smooth || motion.matches) updateTrack();
    else requestUpdate();
  }

  function readRoute() {
    const hash = location.hash.slice(1);
    const chapter = scenes.findIndex(scene => hash === "rooms-" + scene.id);
    if (hash === "rooms" || chapter >= 0) return { view: "rooms", chapter: Math.max(0, chapter) };
    if (hash === "story" || hash === "categories") return { view: hash, chapter: 0 };
    return { view: "home", chapter: 0 };
  }

  function renderRoute({ view: target, chapter }) {
    const previous = view;
    document.documentElement.classList.add("routed");
    view = target;
    navigationTarget = null;
    document.body.dataset.view = view;
    const isExperience = view === "rooms";
    const hasStage = isExperience || view === "home";
    theater.hidden = !hasStage;
    homeWords.hidden = isExperience;
    rail.hidden = !isExperience;
    footer.hidden = hasStage;
    screens.forEach(screen => { screen.hidden = screen.id !== view; });
    headLinks.forEach(link => {
      if (link.hash === "#" + view) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    stage?.setVisible(hasStage);
    if (isExperience) {
      if (previous !== view) active = -1;
      measure();
      scrollToChapter(chapter, false);
    } else {
      active = -1;
      delete document.body.dataset.scene;
      theatreHome();
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  function theatreHome() {
    if (view !== "home") return;
    theater.dataset.athlete = "Maya";
    if (theater.dataset.engine !== "webgl") showFallback();
    stage?.setScrollProgress(0);
    stage?.setScene("home");
  }

  document.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#']");
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    mobileMenu.open = false;
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    renderRoute(readRoute());
  });

  nav.forEach((button, index) => button.addEventListener("click", () => {
    const hash = "#rooms-" + scenes[index].id;
    if (location.hash !== hash) history.pushState(null, "", hash);
    scrollToChapter(index, true);
  }));

  // Scrolling is native in both directions. One rAF updates the text rail and the active animation.
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("hashchange", () => renderRoute(readRoute()));
  window.addEventListener("resize", () => {
    if (view !== "rooms") return;
    const previous = active;
    measure();
    scrollToChapter(Math.max(previous, 0), false);
  });
  motion.addEventListener("change", requestUpdate);

  renderRoute(readRoute());
  try {
    stage = window.createMerachStage?.(document.getElementById("stage"), theater);
  } catch {
    theater.dataset.engine = "fallback";
    showFallback(scenes[active]);
  }
  if (stage) {
    stage.setVisible(!theater.hidden);
    stage.setScene(scenes[active]?.id ?? "home");
  } else theater.dataset.engine = "fallback";

  theater.addEventListener("stage-fallback", () => showFallback(scenes[active]));
})();
