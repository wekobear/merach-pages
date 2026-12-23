"use strict";

if (window.self !== window.top) document.documentElement.classList.add("in-preview");

const panel = document.querySelector(".v3-dialog");
const panelBody = panel.querySelector("#panelContent");
const phoneView = window.matchMedia("(max-width: 767px)");
const toast = document.querySelector(".toast");
let toastTimer;

function notify(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3000);
}

function openPanel(title) {
  document.getElementById("panelTitle").textContent = title;
  panelBody.replaceChildren();
  if (!panel.open) panel.showModal();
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
// Keep visual order and keyboard order in sync with each layout.
function orderHeroActions() {
  const primary = phoneView.matches ? ".hero-shop" : ".hero-learn";
  hero.querySelector(".hero-actions").prepend(hero.querySelector(primary));
}
orderHeroActions();
phoneView.addEventListener("change", orderHeroActions);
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
const features = [
  ["<42 dB Glide", "Gym-Grade Fluidity", "Aluminum pulleys and sealed bearings keep each repetition smooth and quiet.", "./assets/p16-spot-fluidity.jpg", "P16 bearings"],
  ["180° Dual Arc", "Natural Biomechanics", "Independent swivel arms follow the path of each movement.", "./assets/p16-spot-biomechanics.jpg", "P16 cable arm"],
  [feature.querySelector("small").textContent, feature.querySelector("h3").textContent,
    feature.querySelector("p").textContent, featurePhoto.getAttribute("src"), featurePhoto.alt]
];
const pins = document.querySelectorAll(".feature-pin");
function selectFeature(index = -1) {
  feature.hidden = index < 0;
  pins.forEach((pin, i) => pin.setAttribute("aria-expanded", index === i));
  if (feature.hidden) return;
  feature.dataset.pin = index;
  const [metric, title, copy, image, alt] = features[index];
  feature.querySelector("small").textContent = metric;
  feature.querySelector("h3").textContent = title;
  feature.querySelector("p").textContent = copy;
  featurePhoto.src = image;
  featurePhoto.alt = alt;
}
pins.forEach((pin, index) => {
  pin.addEventListener("click", () => selectFeature(pin.getAttribute("aria-expanded") === "true" ? -1 : index));
});
// Start with the bench annotation open. Other page controls must not dismiss it offscreen.
selectFeature(2);
document.getElementById("system").addEventListener("click", event => {
  if (!feature.hidden && !event.target.closest(".feature-pin, #feature-detail")) selectFeature();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !feature.hidden) selectFeature();
});
phoneView.addEventListener("change", () => {
  if (phoneView.matches && !feature.hidden) selectFeature(2);
});

// Prices and contents are the same for all three options in the supplied frames.
const tiers = document.querySelectorAll(".bundle-tiers button");
const badge = document.querySelector(".v3-count");
const bundleTitle = document.getElementById("bundle-title").textContent;
const bundleImage = document.querySelector(".bundle-art img");
let chosenTier = 1;
const bag = [0, 1, 0];
bindChoices(tiers, index => { chosenTier = index; });
const bundleList = document.querySelector(".bundle-list");
function setBundleLayout() {
  bundleList.open = !phoneView.matches;
}
setBundleLayout();
phoneView.addEventListener("change", setBundleLayout);

function syncCount() {
  const quantity = bag.reduce((total, count) => total + count, 0);
  badge.textContent = quantity;
  badge.classList.add("updated");
  badge.hidden = quantity === 0;
  badge.parentElement.setAttribute("aria-label", "Shopping bag, " + quantity + " items");
}
function addBundle() {
  if (panel.open) panel.close();
  bag[chosenTier]++;
  syncCount();
  notify("Corner Gym · Option " + (chosenTier + 1) + " added to bag");
}
document.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click", addBundle));

function showBag() {
  openPanel("Shopping Bag");
  let total = 0;
  bag.forEach((quantity, index) => {
    if (!quantity) return;
    total += quantity * 399;
    const row = document.createElement("div");
    row.dataset.option = index;
    row.innerHTML = '<p>Corner Gym · Option ' + (index + 1) + ' · $399.00</p>' +
      '<div class="cart-quantity"><button aria-label="Remove one">−</button><span>' + quantity +
      '</span><button aria-label="Add one">+</button></div>';
    row.querySelectorAll("button").forEach((button, position) => {
      button.addEventListener("click", () => {
        bag[index] += position === 0 ? -1 : 1;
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
  summary.textContent = total ? "Subtotal · $" + total.toFixed(2) : "Your bag is empty.";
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
  cart: showBag,
  brand: () => {
    const brand = document.getElementById("brand");
    showDetail(brand.querySelector("h2").textContent, brand.querySelector("p").textContent, brand.querySelector("img").src);
    panelBody.insertAdjacentHTML("beforeend", '<a href="#smart-connectivity" class="btn-pill btn-dark">Explore Our App</a>');
  },
  bundle: () => {
    showDetail(bundleTitle, document.querySelector(".bundle-list summary").textContent + " · $399.00", bundleImage.src);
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
document.getElementById("v3Subscribe")?.addEventListener("submit", event => {
  event.preventDefault();
  notify("Preview only · No email was submitted.");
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

document.querySelectorAll(".v3l-review").forEach(review => {
  const portrait = review.querySelector(".v3l-portrait");
  const author = review.querySelector(".v3l-author").textContent.trim();
  const copy = review.querySelector(".v3l-product > span:nth-child(2)");
  const title = copy.firstChild.textContent;
  const description = copy.lastChild.textContent;
  review.querySelector(".v3l-story").addEventListener("click", () => {
    showDetail(author, "★★★★★  ·  " + title, portrait.src);
  });
  review.querySelector(".v3l-product").addEventListener("click", () => {
    const product = review.querySelector(".v3l-machine img");
    showDetail(title, description, product.src);
  });
});

document.querySelectorAll(".v3l-guide").forEach(guide => {
  const photo = guide.querySelector(".v3l-guide-cover img:last-child");
  guide.addEventListener("click", () => {
    showDetail("Find the Right Equipment", "MERACH T12 Treadmill · Auto-Incline Cushioned Folding", photo.src);
  });
});
