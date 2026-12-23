"use strict";

if (window.self !== window.top) document.documentElement.classList.add("in-preview");

const isSheet = new URLSearchParams(location.search).get("view") === "states";
const panel = document.querySelector(".v3-dialog");
const panelBody = panel.querySelector("#panelContent");
const phoneView = window.matchMedia("(max-width: 767px)");
const toast = document.querySelector(".toast");
let toastTimer;

if (!isSheet) {
  const header = document.querySelector(".v3-nav");
  const sale = document.querySelector(".v3-sale");
  let previousY = window.scrollY;
  let hideTimer;

  function hideWhenIdle() {
    clearTimeout(hideTimer);
    if (header.classList.contains("is-floating")) {
      hideTimer = setTimeout(() => header.classList.add("is-hidden"), 850);
    }
  }

  function updateHeader() {
    const y = Math.max(0, window.scrollY);
    const floating = y > sale.offsetHeight;
    header.classList.toggle("is-floating", floating);
    header.classList.toggle("is-hidden", floating && y >= previousY);
    if (floating && y < previousY) hideWhenIdle();
    else clearTimeout(hideTimer);
    previousY = y;
  }

  // Let a mouse user explore the bar without pinning it after a touch.
  header.addEventListener("pointermove", event => {
    if (event.pointerType === "mouse") clearTimeout(hideTimer);
  });
  header.addEventListener("pointerleave", hideWhenIdle);
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();
}

function notify(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3000);
}

function openPanel(title, kind = "detail") {
  panel.dataset.kind = kind;
  document.getElementById("panelTitle").textContent = title;
  panelBody.replaceChildren();
  if (!isSheet && !panel.open) panel.showModal();
  else if (panel.open) panel.querySelector("[data-close]").focus();
  panel.scrollTop = 0;
}

function showDetail(title, description, imageSrc) {
  openPanel(title);
  if (imageSrc) {
    const photo = new Image();
    photo.src = imageSrc;
    photo.alt = title;
    panelBody.append(photo);
  }
  const copy = document.createElement("p");
  copy.textContent = description;
  panelBody.append(copy);
}

panel.addEventListener("click", event => {
  if (event.target.closest("[data-close],a")) panel.close();
  if (event.target !== panel) return;
  const bounds = panel.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) panel.close();
});

function press(buttons, activeIndex) {
  buttons.forEach((button, index) => button.setAttribute("aria-pressed", index === activeIndex));
}

function bindChoices(buttons, select) {
  buttons.forEach((button, index) => {
    button.addEventListener("keydown", event => {
      const enabled = Array.from(buttons).filter(item => !item.disabled);
      const current = enabled.indexOf(button);
      const next = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: enabled.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const target = enabled[(next + enabled.length) % enabled.length];
      target.focus();
      target.click();
    });
    button.addEventListener("click", () => {
      press(buttons, index);
      select(index);
    });
  });
}

// Match scroll snap positions, including a final card aligned to the right edge.
function setupRail(track, dots, onWideSelect) {
  let cards = [];
  let stops = [];
  let controls = [];
  let frame;
  function measureStops() {
    if (!phoneView.matches) return cards.map((_, index) => index);
    const end = track.scrollWidth - track.clientWidth;
    if (!end || cards.length < 2) return [0];

    // Page small equipment cards together. Wider stories advance one card at a time.
    const stride = cards[1].offsetLeft - cards[0].offsetLeft;
    const step = track.classList.contains("v3-items") ? Math.max(1, Math.floor(track.clientWidth / stride)) : 1;
    const positions = [0];
    for (let i = step; i < cards.length; i += step) {
      const left = cards[i].offsetLeft - cards[0].offsetLeft;
      // Merge a near-duplicate final stop into the right-aligned page.
      if (end - left < stride / 2) break;
      positions.push(left);
    }
    positions.push(end);
    return positions;
  }

  function sync() {
    if (!phoneView.matches || !cards.length) return;
    const distances = stops.map(stop => Math.abs(stop - track.scrollLeft));
    press(controls, distances.indexOf(Math.min(...distances)));
  }
  function refresh() {
    if (!track.isConnected) return;
    cards = Array.from(track.children).filter(card => card.getClientRects().length);
    stops = measureStops();
    controls = stops.map((_, index) => {
      const button = document.createElement("button");
      button.setAttribute("aria-label", "Show slide " + (index + 1) + " of " + stops.length);
      button.addEventListener("click", () => {
        if (!phoneView.matches) {
          onWideSelect?.(index);
          return;
        }
        track.scrollTo({ left: stops[index], behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      });
      return button;
    });
    dots.replaceChildren(...controls);
    track.scrollLeft = 0;
    press(controls, 0);
  }
  function scheduleSync() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(sync);
  }
  track.addEventListener("scroll", scheduleSync, { passive: true });
  new ResizeObserver(() => {
    if (phoneView.matches) {
      const next = measureStops();
      if (next.length !== stops.length) refresh();
      else stops = next;
    }
    scheduleSync();
  }).observe(track);
  phoneView.addEventListener("change", refresh);
  refresh();
  return refresh;
}

const hero = document.querySelector(".v3-hero");
const heroPhoto = hero.querySelector(".hero-art");
const heroSlides = [
  [hero.querySelector("h1").textContent, hero.querySelector("p").textContent, heroPhoto.getAttribute("src"), heroPhoto.alt],
  ["Home Strength", "One system. Room to grow stronger.", "./assets/v3/home-gym.png", "Home strength training"]
];
bindChoices(hero.querySelectorAll(".v3-dots button"), index => {
  const [heading, subtitle, src, alt] = heroSlides[index];
  heroPhoto.src = src;
  heroPhoto.alt = alt;
  hero.classList.toggle("alternate", index !== 0);
  hero.querySelector("h1").textContent = heading;
  hero.querySelector("p").textContent = subtitle;
});

const categoryButtons = document.querySelectorAll("#categories .v3-switch button");
const items = Array.from(document.querySelectorAll(".v3-item"));
setupRail(document.querySelector(".v3-items"), document.querySelector("#categories .v3-dots"));
const catalog = items.map(item => ({
  name: item.querySelector(".item-name span").textContent,
  photo: item.querySelector(".item-art img").getAttribute("src")
}));
const equipment = ["Rowing Machine", "Exercise Bike", "Walking Pad", "Home Strength", "Active Recovery"];
const goals = ["Full-Body Rowing", "Fat Burn HIIT", "Daily Steps", "Home Strength", "Active Recovery"];
const cutouts = ["cat-rowers.png", "cat-bikes.png", "cat-walkingpad.png", "cat-strength.jpg", "cat-essential.png"];
bindChoices(categoryButtons, index => {
  items.forEach((item, i) => {
    item.querySelector(".item-name span").textContent = index ? goals[i] : catalog[i].name;
    item.querySelector(".item-art img").src = index ? "./assets/" + cutouts[i] : catalog[i].photo;
  });
  document.querySelector(".v3-items").scrollLeft = 0;
});
document.querySelectorAll("[data-category]").forEach(link => {
  link.addEventListener("click", () => categoryButtons[Number(link.dataset.category)].click());
});
items.forEach((item, i) => {
  item.addEventListener("click", () => {
    showDetail(equipment[i], goals[i], item.querySelector(".item-art img").src);
    const link = document.createElement("a");
    link.className = "btn-pill btn-dark";
    link.href = ["#moments", "#bundle", "#hero", "#system", "#smart-connectivity"][i];
    link.textContent = "Explore";
    panelBody.append(link);
  });
});

const feature = document.getElementById("feature-detail");
const featurePhoto = feature.querySelector("img");
const pins = document.querySelectorAll(".feature-pin");
const features = [
  ["<42 dB Glide", pins[0].ariaLabel, "Aluminum pulleys and sealed bearings keep each repetition smooth and quiet.", "./assets/p16-spot-fluidity.jpg", "P16 bearings"],
  ["180° Dual Arc", pins[1].ariaLabel, "Independent swivel arms follow the path of each movement.", "./assets/p16-spot-biomechanics.jpg", "P16 cable arm"],
  [feature.querySelector("small").textContent, pins[2].ariaLabel,
    feature.querySelector("p").textContent, featurePhoto.getAttribute("src"), featurePhoto.alt]
];
function renderFeature(index, content, heading) {
  const [metric, title, copy, image, alt] = features[index];
  heading.textContent = title;
  content.querySelector("small").textContent = metric;
  content.querySelector("p").textContent = copy;
  const photo = content.querySelector("img");
  photo.src = image;
  photo.alt = alt;
}

function bindFeatureNavigation(move) {
  panelBody.querySelectorAll(".feature-controls [data-step]").forEach(button => {
    button.addEventListener("click", () => move(Number(button.dataset.step)));
  });

  // The dialog is shared with other panels. Only listen during this opening.
  const controller = new AbortController();
  const { signal } = controller;
  panel.addEventListener("close", () => controller.abort(), { once: true });
  panel.addEventListener("keydown", event => {
    if (event.defaultPrevented || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }, { signal });

  let start;
  panel.addEventListener("pointerdown", event => {
    start = null;
    if (!event.isPrimary || event.button !== 0 || !event.target.closest(".feature-content, h2")) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    panel.setPointerCapture(event.pointerId);
  }, { signal });
  panel.addEventListener("pointercancel", () => { start = null; }, { signal });
  panel.addEventListener("pointerup", event => {
    if (start?.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    // Allow a tap or a mostly vertical drag without changing features.
    if (Math.abs(dx) >= Math.max(40, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
  }, { signal });
}

function openFeaturePanel(index) {
  openPanel(features[index][1], "feature");
  panelBody.append(document.getElementById("featurePanel").content.cloneNode(true));
  const content = panelBody.querySelector(".feature-content");
  const heading = panel.querySelector("h2");
  renderFeature(index, content, heading);
  if (!isSheet) bindFeatureNavigation(delta => {
    index = (index + delta + features.length) % features.length;
    renderFeature(index, content, heading);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      content.animate([
        { transform: `translateX(${delta * 16}px)`, opacity: .65 },
        { transform: "translateX(0)", opacity: 1 }
      ], { duration: 180, easing: "ease-out" });
    }
  });
  pins[0].setAttribute("aria-expanded", "true");
}

function selectFeature(index = -1) {
  feature.hidden = index < 0;
  pins.forEach((pin, i) => pin.setAttribute("aria-expanded", i === index));
  if (feature.hidden) return;
  feature.dataset.pin = index;
  renderFeature(index, feature, feature.querySelector("h3"));
}
pins.forEach((pin, index) => {
  const label = document.createElement("span");
  label.className = "feature-label";
  label.textContent = pin.ariaLabel;
  pin.append(label);
  pin.addEventListener("click", () => {
    if (phoneView.matches) openFeaturePanel(index);
    else selectFeature(pin.getAttribute("aria-expanded") === "true" ? -1 : index);
  });
});
function closeFeature() {
  if (feature.contains(document.activeElement)) {
    pins[phoneView.matches ? 0 : Number(feature.dataset.pin)].focus({ preventScroll: true });
  }
  selectFeature();
}
feature.querySelector(".feature-close").addEventListener("click", closeFeature);
document.getElementById("system").addEventListener("click", event => {
  if (!feature.hidden && !event.target.closest(".feature-pin, #feature-detail")) selectFeature();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !panel.open && !feature.hidden) closeFeature();
});
panel.addEventListener("close", () => {
  if (!panel.open && panel.dataset.kind === "feature" && feature.hidden) {
    pins[0].setAttribute("aria-expanded", "false");
  }
});
function syncFeatureLayout() {
  if (panel.open && panel.dataset.kind === "feature") panel.close();
  if (!feature.hidden) closeFeature();
  pins[0].setAttribute("aria-controls", phoneView.matches ? panel.id : feature.id);
  if (phoneView.matches) pins[0].setAttribute("aria-haspopup", "dialog");
  else pins[0].removeAttribute("aria-haspopup");
}
syncFeatureLayout();
phoneView.addEventListener("change", syncFeatureLayout);

// Each V3 tier remembers its own selection. All three kits use the V3 preview price.
const tiers = document.querySelectorAll(".bundle-tiers button");
const badge = document.querySelector(".v3-count");
const bundleTitle = document.getElementById("bundle-title").textContent;
const bundleImage = document.querySelector(".bundle-art img");
const bundleOptions = document.querySelector(".bundle-options");
const bundleInputs = bundleOptions.querySelectorAll("input");
const bundleTrigger = document.querySelector(".bundle-trigger");
const bundleTotal = document.querySelector(".bundle-total");
const unitPrice = Number(bundleTotal.querySelector("strong").textContent.slice(1));
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const tierKits = Array.from(tiers, (_, tier) => Array.from(bundleInputs, input => ({
  tier,
  name: input.parentElement.textContent,
  model: input.parentElement.querySelector("strong").textContent,
  quantity: 0
})));
let chosenTier = 1;
const selectedByTier = Array.from(tiers, () => 0);
const bag = tierKits.flat();
tierKits[chosenTier][0].quantity = 1;

function optionName(index) {
  return tiers[index].querySelector("span").textContent + " · Option " + (index + 1);
}
function selectedKit() {
  return tierKits[chosenTier][selectedByTier[chosenTier]];
}
function selectKit(index) {
  selectedByTier[chosenTier] = index;
  bundleInputs[index].checked = true;
  bundleTrigger.querySelector(".bundle-selection").textContent = selectedKit().name;
}
bindChoices(tiers, index => {
  chosenTier = index;
  selectKit(selectedByTier[chosenTier]);
});
bundleInputs.forEach((input, index) => input.addEventListener("change", () => selectKit(index)));
selectKit(selectedByTier[chosenTier]);

function openBundlePicker() {
  openPanel("Choose a bundle", "bundles");
  // Keep the draft in its own radio group until the user confirms.
  const draft = bundleOptions.cloneNode(true);
  const draftInputs = Array.from(draft.querySelectorAll("input"));
  draftInputs.forEach(input => { input.name = "bundle-draft"; });
  // Lead with the distinguishing model and price above the shared equipment.
  draft.querySelectorAll(".kit-model").forEach(model => {
    const description = model.parentElement;
    const price = document.createElement("strong");
    price.textContent = "$" + unitPrice;
    description.before(model.querySelector("strong"), price);
    model.remove();
  });
  const confirm = document.createElement("button");
  confirm.className = "btn-pill btn-dark";
  confirm.textContent = "Confirm selection";
  confirm.addEventListener("click", () => {
    selectKit(draftInputs.findIndex(input => input.checked));
    panel.close();
  });
  panelBody.append(draft, confirm);
}
bundleTrigger.addEventListener("click", openBundlePicker);
phoneView.addEventListener("change", () => {
  if (panel.open && panel.dataset.kind === "bundles") panel.close();
});

function syncCount() {
  const quantity = bag.reduce((total, kit) => total + kit.quantity, 0);
  badge.textContent = quantity;
  badge.classList.add("updated");
  badge.hidden = quantity === 0;
  badge.parentElement.setAttribute("aria-label", "Shopping bag, " + quantity + " items");
}
function addBundle() {
  selectedKit().quantity++;
  syncCount();
  showBag();
}
document.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click", addBundle));

function showBag(kits = bag) {
  openPanel("Shopping Bag", "bag");
  let total = 0;
  kits.forEach((kit, index) => {
    const { quantity, tier, name } = kit;
    if (!quantity) return;
    total += quantity * unitPrice;
    const row = document.getElementById("bagItem").content.firstElementChild.cloneNode(true);
    row.dataset.option = index;
    row.querySelector("img").src = bundleImage.src;
    row.querySelector("small").textContent = optionName(tier) + " · " + name;
    row.querySelector("strong").textContent = dollars.format(unitPrice);
    row.querySelector(".cart-quantity span").textContent = quantity;
    row.querySelector(".cart-quantity").setAttribute("aria-label", optionName(tier) + " · " + kit.model);
    row.querySelectorAll("button").forEach((button, position) => {
      button.addEventListener("click", () => {
        kit.quantity += position === 0 ? -1 : 1;
        syncCount();
        showBag();
        const currentRow = panelBody.querySelector('[data-option="' + index + '"]');
        const nextRow = currentRow || panelBody.querySelector("[data-option]");
        if (nextRow) nextRow.querySelectorAll("button")[position].focus();
        else panelBody.querySelector("a").focus();
      });
    });
    panelBody.append(row);
  });
  const summary = document.createElement("p");
  summary.className = "bag-summary";
  summary.setAttribute("role", "status");
  summary.textContent = total ? "Subtotal · " + dollars.format(total) : "Your bag is empty.";
  panelBody.append(summary);
  panelBody.insertAdjacentHTML("beforeend", '<a class="btn-pill btn-dark" href="#bundle">Continue shopping</a>');
}

const spaceCards = Array.from(document.querySelectorAll(".space-story"));
const rooms = [
  spaceCards.map((card, index) => ({
    title: card.querySelector("h3").textContent,
    desc: card.querySelector("p").textContent,
    img: card.querySelector("img").getAttribute("src"),
    alt: card.querySelector("img").alt,
    crop: index
  })),
  [
    { title: "Quiet Morning Walk", desc: "Start the morning with a walk before your first meeting.", img: "./assets/moment-bedroom-1.jpg" },
    { title: "Evening Wind-Down", desc: "Low-impact cycling that clears the mind without disturbing the home.", img: "./assets/moment-bedroom-2.jpg" },
    { title: "Active Recovery", desc: "Loosen tight muscles with gentle vibration recovery before sleep.", img: "./assets/moment-bedroom-3.jpg" }
  ],
  [
    { title: "Living Room Studio", desc: "Furniture-grade wood and sleek matte steel crafted for modern interiors.", img: "./assets/cat-lifestyle-rowers.jpg" },
    { title: "Family Challenge", desc: "Sync live leaderboards to your TV through the MERACH App.", img: "./assets/cat-lifestyle-bikes.jpg" },
    { title: "Weekend Endurance", desc: "Scenic interactive routes from the comfort of your sofa view.", img: "./assets/cat-lifestyle-walkingpad.jpg" }
  ]
];
const sceneDots = document.querySelector(".space-controls .v3-dots");
let roomIndex = 0;
let sceneIndex = 0;
function renderScenes(index) {
  sceneIndex = (index + spaceCards.length) % spaceCards.length;
  press(Array.from(sceneDots.children), sceneIndex);
  spaceCards.forEach((card, position) => {
    const story = rooms[roomIndex][(sceneIndex + position) % spaceCards.length];
    const img = card.querySelector("img");
    img.src = story.img;
    img.alt = story.alt || story.title;
    card.dataset.crop = story.crop ?? "";
    card.querySelector("h3").textContent = story.title;
    card.querySelector("p").textContent = story.desc;
  });
}
const refreshScenes = setupRail(document.querySelector(".space-grid"), sceneDots, renderScenes);
renderScenes(0);
phoneView.addEventListener("change", () => renderScenes(0));
bindChoices(document.querySelectorAll("#moments .v3-switch button"), index => {
  roomIndex = index;
  renderScenes(0);
  refreshScenes();
});
document.querySelectorAll(".space-controls > button").forEach((button, index) => {
  button.addEventListener("click", () => renderScenes(sceneIndex + (index ? 1 : -1)));
});
spaceCards.forEach(card => {
  card.querySelector("button").addEventListener("click", () => {
    showDetail(card.querySelector("h3").textContent, card.querySelector("p").textContent, card.querySelector("img").src);
  });
});

const sections = [
  ["Shop by equipment", "#categories"], ["Home Fitness Solution", "#system"],
  ["Corner Gym Bundle", "#bundle"], ["Equipment for Moments In Your Day", "#moments"],
  ["Smart Connectivity", "#smart-connectivity"], ["Group Discount", "#group-discount"],
  ["Support", "#footer"]
];
function navigation(searchable) {
  openPanel(searchable ? "Search MERACH" : "Menu");
  const nav = document.createElement("nav");
  const showResults = query => {
    const term = query.trim().toLowerCase();
    nav.replaceChildren();
    if (term) {
      items.forEach((item, i) => {
        if (!(equipment[i] + " " + goals[i]).toLowerCase().includes(term)) return;
        const result = document.createElement("button");
        result.textContent = equipment[i];
        result.addEventListener("click", () => item.click());
        nav.append(result);
      });
    }
    sections.forEach(([name, href]) => {
      if (!name.toLowerCase().includes(term)) return;
      const link = document.createElement("a");
      link.href = href;
      link.textContent = name;
      nav.append(link);
    });
    if (!nav.children.length) nav.textContent = "No results found.";
  };
  if (searchable) {
    const input = document.createElement("input");
    input.type = "search";
    input.placeholder = "Search equipment and collections";
    input.setAttribute("aria-label", input.placeholder);
    input.addEventListener("input", () => showResults(input.value));
    panelBody.append(input);
    input.focus();
  }
  panelBody.append(nav);
  showResults("");
}

const actions = {
  search: () => navigation(true),
  menu: () => navigation(false),
  cart: () => showBag(),
  brand: () => {
    const brand = document.getElementById("brand");
    showDetail(brand.querySelector("h2").textContent, brand.querySelector("p").textContent, brand.querySelector("img").src);
    panelBody.insertAdjacentHTML("beforeend", '<a href="#smart-connectivity" class="btn-pill btn-dark">Explore Our App</a>');
  },
  bundle: () => {
    showDetail(bundleTitle, selectedKit().name, bundleImage.src);
    const selected = document.createElement("p");
    selected.textContent = optionName(chosenTier) + " · " + dollars.format(unitPrice);
    panelBody.append(selected);
    const add = document.createElement("button");
    add.className = "btn-pill btn-dark";
    add.textContent = "Add to Cart";
    add.addEventListener("click", addBundle);
    panelBody.append(add);
  },
  account: () => {
    showDetail("Global Elite Membership", document.querySelector(".v3l-benefit p").textContent);
    panelBody.insertAdjacentHTML("beforeend", '<a href="#footer" class="btn-pill btn-dark">Subscribe</a>');
  },
  region: () => {
    showDetail("Store region", "Germany");
    panelBody.insertAdjacentHTML("beforeend", '<a href="#downloads" class="btn-pill btn-dark">More stores</a>');
  }
};
document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", actions[button.dataset.open]);
});
document.querySelectorAll("[data-info]").forEach(button => {
  button.addEventListener("click", () => {
    const label = button.dataset.info || button.getAttribute("aria-label") || button.textContent.trim();
    notify(label + " · Preview only");
  });
});
// Local preview only. Do not send or persist the visitor’s address.
const subscribe = document.getElementById("v3Subscribe");
const email = subscribe.elements.email;
function setFeedback(state) {
  subscribe.dataset.state = state;
  email.setAttribute("aria-invalid", state === "error");
  subscribe.querySelector(".email-feedback").textContent = {
    error: email.validity.valueMissing ? "Enter your email address." : "Enter a valid email address.",
    success: "Subscription successful · Preview only. No email was sent.",
    idle: ""
  }[state];
}
email.addEventListener("input", () => setFeedback("idle"));
subscribe.addEventListener("submit", event => {
  event.preventDefault();
  const valid = email.validity.valid;
  setFeedback(valid ? "success" : "error");
  if (!valid) email.focus();
});

// Membership pages contain up to three vertically stacked cards.
const benefits = document.querySelector(".v3l-benefits");
const benefitPages = document.querySelectorAll(".v3l-values .v3l-pager button");
bindChoices(benefitPages, index => {
  benefits.scrollLeft = index ? benefits.scrollWidth - benefits.clientWidth : 0;
});
benefits.addEventListener("scroll", () => {
  press(benefitPages, Number(benefits.scrollLeft > benefits.clientWidth / 2));
}, { passive: true });

const gallery = document.querySelector(".v3l-gallery");
const refreshReviews = setupRail(gallery, gallery.nextElementSibling);
bindChoices(document.querySelectorAll(".v3l-reviews .v3-switch button"), index => {
  gallery.classList.toggle("is-consumers", index === 1);
  for (const review of gallery.children) {
    review.hidden = index === 1 && !review.hasAttribute("data-consumer");
  }
  gallery.scrollLeft = 0;
  refreshReviews();
});
const articles = document.querySelector(".v3l-articles");
setupRail(articles, articles.nextElementSibling);

const groupTrack = document.querySelector(".v3l-groups");
const groupButtons = document.querySelectorAll(".v3l-bullets button");
const groupCards = Array.from(groupTrack.children);
let firstGroup = 0;

function rotateGroups(offset) {
  const count = groupCards.length;
  firstGroup = (offset + count) % count;
  groupTrack.append(...groupCards.slice(firstGroup), ...groupCards.slice(0, firstGroup));
  press(groupButtons, (firstGroup + count - 1) % count);
}

document.querySelector(".v3l-prev").addEventListener("click", () => rotateGroups(firstGroup - 1));
document.querySelector(".v3l-next").addEventListener("click", () => rotateGroups(firstGroup + 1));
groupButtons.forEach((button, index) => {
  button.addEventListener("click", () => rotateGroups(index + 1));
});

groupCards.forEach(card => {
  const photo = card.querySelector(".v3l-group-photo");
  card.addEventListener("click", () => showDetail("Group Discount", photo.alt, photo.src));
});

const reviews = Array.from(gallery.children);
function showReview(review) {
  const visible = reviews.filter(item => item.getClientRects().length);
  const index = visible.indexOf(review);
  openPanel(review.querySelector(".v3l-author").textContent.trim(), "review");
  const content = document.getElementById("reviewPanel").content.cloneNode(true);
  const portrait = review.querySelector(".v3l-portrait");
  const poster = content.querySelector("img");
  poster.src = portrait.src;
  poster.alt = portrait.alt;
  // V3 ships stills. Only offer playback when the matching clip is present.
  if (review.dataset.video) {
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.poster = portrait.src;
    video.src = review.dataset.video;
    poster.replaceWith(video);
  }
  content.querySelector("strong").append(review.querySelector(".v3l-product > span:nth-child(2)").cloneNode(true));
  content.querySelector("output").textContent = (index + 1) + " / " + visible.length;
  content.querySelectorAll("button").forEach((button, i) => {
    button.addEventListener("click", () => {
      showReview(visible[(index + (i ? 1 : -1) + visible.length) % visible.length]);
      panelBody.querySelectorAll("button")[i].focus({ preventScroll: true });
    });
  });
  panelBody.append(content);
}
panel.addEventListener("close", () => panelBody.querySelector("video")?.pause());
reviews.forEach(review => {
  const copy = review.querySelector(".v3l-product > span:nth-child(2)");
  review.querySelector(".v3l-story").addEventListener("click", () => showReview(review));
  review.querySelector(".v3l-product").addEventListener("click", () => {
    const product = review.querySelector(".v3l-machine img");
    showDetail(copy.firstChild.textContent, copy.lastChild.textContent, product.src);
  });
});

document.querySelectorAll(".v3l-guide").forEach(guide => {
  const photo = guide.querySelector(".v3l-guide-cover img:last-child");
  guide.addEventListener("click", () => {
    showDetail("Find the Right Equipment", "MERACH T12 Treadmill · Auto-Incline Cushioned Folding", photo.src);
  });
});

// A clipped neighbour hints at scrolling. Reveal its caption as the card
// snaps into place, or immediately if a keyboard user focuses the card.
if (!isSheet) {
  document.querySelectorAll(".v3-rail, .v3l-groups").forEach(track => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle("is-peek", entry.intersectionRatio < 0.85);
      }
    }, { root: track, threshold: 0.85 });
    Array.from(track.children).forEach(card => observer.observe(card));
  });
}

// Only load the handoff sheet on its explicit URL. The default page has no toolbar.
if (isSheet) {
  const sheet = document.createElement("script");
  sheet.src = "./v3-states.js?v=feature-sheet";
  document.head.append(sheet);
}
