/* ==========================================================================
   MERACH Homepage — Interactive Behaviors
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Toast & Modal Helpers
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  const infoModal = document.getElementById("infoModal");
  const infoModalTitle = document.getElementById("infoModalTitle");
  const infoModalBody = document.getElementById("infoModalBody");
  const searchModal = document.getElementById("searchModal");
  const mobileMenuDrawer = document.getElementById("mobileMenuDrawer");
  const reviewModal = document.getElementById("reviewModal");

  function openModal(modal) {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeAllModals() {
    [infoModal, searchModal, mobileMenuDrawer, reviewModal].forEach((m) => {
      if (m) m.hidden = true;
    });
    const menuBtn = document.getElementById("openMobileMenuBtn");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeAllModals);
  });

  [infoModal, searchModal, mobileMenuDrawer, reviewModal].forEach((backdrop) => {
    if (!backdrop) return;
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  /* ------------------------------------------------------------------------
     2. Sticky Header (White Background + Black Text on Scroll) & Actions
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById("siteHeader");
  function syncHeaderScrollState() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 20);
  }
  window.addEventListener("scroll", syncHeaderScrollState, { passive: true });
  syncHeaderScrollState();

  const openSearchBtn = document.getElementById("openSearchBtn");
  const openCartBtn = document.getElementById("openCartBtn");
  const openAccountBtn = document.getElementById("openAccountBtn");
  const openMobileMenuBtn = document.getElementById("openMobileMenuBtn");
  const closeMobileMenuBtn = document.getElementById("closeMobileMenuBtn");
  const searchInput = document.getElementById("searchInput");

  if (openSearchBtn) {
    openSearchBtn.addEventListener("click", () => {
      openModal(searchModal);
      setTimeout(() => searchInput && searchInput.focus(), 50);
    });
  }

  const cartItems = [];
  const headerCartBadge = document.getElementById("headerCartBadge");

  function syncCartBadge() {
    if (!headerCartBadge) return;
    const count = cartItems.length;
    headerCartBadge.textContent = String(count);
    headerCartBadge.hidden = count === 0;
  }

  if (openCartBtn) {
    openCartBtn.addEventListener("click", () => {
      infoModalTitle.textContent = cartItems.length
        ? `Your Cart (${cartItems.length})`
        : "Your Cart";
      infoModalBody.textContent = cartItems.length
        ? `Items ready for checkout: ${cartItems.map((item) => `${item.title} (${item.price})`).join(" · ")}. Includes Free MERACH App & 2-Year Warranty.`
        : "Your MERACH cart is currently empty. Explore our walking pads, treadmills, rowers, and strength systems to get started.";
      openModal(infoModal);
    });
  }

  if (openAccountBtn) {
    openAccountBtn.addEventListener("click", () => {
      infoModalTitle.textContent = "MERACH Account";
      infoModalBody.textContent =
        "Sign in to track orders, sync your MERACH App training data, and manage warranty coverage.";
      openModal(infoModal);
    });
  }

  if (openMobileMenuBtn) {
    openMobileMenuBtn.addEventListener("click", () => {
      openMobileMenuBtn.setAttribute("aria-expanded", "true");
      openModal(mobileMenuDrawer);
    });
  }

  if (closeMobileMenuBtn) {
    closeMobileMenuBtn.addEventListener("click", closeAllModals);
  }

  document.querySelectorAll(".drawer-link").forEach((link) => {
    link.addEventListener("click", closeAllModals);
  });

  const searchForm = document.getElementById("searchForm");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = (searchInput.value || "").trim();
      closeAllModals();
      showToast(q ? `Showing results for “${q}”` : "Enter a product name to search");
    });
  }

  document.querySelectorAll(".search-tag").forEach((tag) => {
    tag.addEventListener("click", () => {
      if (searchInput) {
        searchInput.value = tag.dataset.searchTerm || tag.textContent;
        searchInput.focus();
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. Hero Carousel
     ------------------------------------------------------------------------ */
  const heroSlides = [
    {
      title: "Merach UltraWalk W60 Plus",
      subtitle: "Your First and Last Walking Pad. One Machine Built to Last",
      bgPc: "./assets/hero-bg-pc.png",
      bgMobile: "./assets/hero-bg-mobile.png",
      progress: "62.18%",
    },
    {
      title: "MERACH P16 Strength System",
      subtitle: "Heavy-Duty Steel Foundation Built for Full-Body Home Training",
      bgPc: "./assets/system-banner-pc.png",
      bgMobile: "./assets/system-banner-mobile.png",
      progress: "100%",
    },
    {
      title: "NovaRow 950 Water Rower",
      subtitle: "Engage Over 86% of Your Muscles in Just 20 Minutes at Home",
      bgPc: "./assets/moment-1.png",
      bgMobile: "./assets/moment-1.png",
      progress: "100%",
    },
    {
      title: "S26 Aura Exercise Bike",
      subtitle: "Whisper-Quiet Magnetic Resistance Built for High-Intensity Intervals",
      bgPc: "./assets/blog-1.png",
      bgMobile: "./assets/blog-1.png",
      progress: "100%",
    },
    {
      title: "Leading the Future of Fitness",
      subtitle: "AI Motion Algorithms and AR Connected Training for Every Home",
      bgPc: "./assets/future-bg-pc.png",
      bgMobile: "./assets/future-bg-mobile.png",
      progress: "100%",
    },
    {
      title: "After-Work Cardio Reset",
      subtitle: "Commercial-Grade Cushioned Decks Designed for Quiet Daily Runs",
      bgPc: "./assets/moment-2.png",
      bgMobile: "./assets/moment-2.png",
      progress: "100%",
    },
  ];

  const HERO_AUTOPLAY_MS = 6000;
  let currentHeroSlide = 0;
  let heroElapsedMs = 0;
  let heroLastTick = 0;
  let heroRafId = null;
  let heroSwapTimer = null;

  const heroTitleEl = document.getElementById("heroTitle");
  const heroSubtitleEl = document.getElementById("heroSubtitle");
  const heroBgMedia = document.getElementById("heroBgMedia");
  const heroBgImg = document.getElementById("heroBgImg");
  const heroSourceMobile = heroBgMedia ? heroBgMedia.querySelector("source") : null;
  const heroContent = document.getElementById("heroSlideContent");
  const heroIndicatorBtns = Array.from(document.querySelectorAll("#heroIndicators .hero-indicator"));

  function resetHeroIndicators(activeIdx) {
    heroIndicatorBtns.forEach((btn, i) => {
      const fill = btn.querySelector(".hero-indicator-fill");
      const active = i === activeIdx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      if (fill) {
        fill.style.width = "0%";
      }
    });
  }

  function setHeroSlide(index, instant = false) {
    const count = window.innerWidth <= 767 ? 5 : heroSlides.length;
    currentHeroSlide = ((index % count) + count) % count;
    const slide = heroSlides[currentHeroSlide];

    heroElapsedMs = 0;
    heroLastTick = performance.now();
    resetHeroIndicators(currentHeroSlide);

    clearTimeout(heroSwapTimer);
    if (instant) {
      if (heroTitleEl) heroTitleEl.textContent = slide.title;
      if (heroSubtitleEl) heroSubtitleEl.textContent = slide.subtitle;
      if (heroBgImg) heroBgImg.src = slide.bgPc;
      if (heroSourceMobile) heroSourceMobile.srcset = slide.bgMobile;
      if (heroContent) heroContent.style.opacity = "1";
    } else {
      if (heroContent) heroContent.style.opacity = "0";
      heroSwapTimer = setTimeout(() => {
        if (heroTitleEl) heroTitleEl.textContent = slide.title;
        if (heroSubtitleEl) heroSubtitleEl.textContent = slide.subtitle;
        if (heroBgImg) heroBgImg.src = slide.bgPc;
        if (heroSourceMobile) heroSourceMobile.srcset = slide.bgMobile;
        if (heroContent) heroContent.style.opacity = "1";
      }, 140);
    }
  }

  function tickHeroAutoplay(now) {
    if (!heroLastTick) heroLastTick = now;
    const dt = now - heroLastTick;
    heroLastTick = now;

    if (!document.hidden && heroIndicatorBtns.length) {
      heroElapsedMs += Math.min(dt, 100);
      const pct = Math.min((heroElapsedMs / HERO_AUTOPLAY_MS) * 100, 100);
      const activeBtn = heroIndicatorBtns[currentHeroSlide];
      const activeFill = activeBtn ? activeBtn.querySelector(".hero-indicator-fill") : null;
      if (activeFill) {
        activeFill.style.width = `${pct.toFixed(2)}%`;
      }
      if (heroElapsedMs >= HERO_AUTOPLAY_MS) {
        setHeroSlide(currentHeroSlide + 1);
      }
    }

    heroRafId = requestAnimationFrame(tickHeroAutoplay);
  }

  const heroPrevBtn = document.getElementById("heroPrevBtn");
  const heroNextBtn = document.getElementById("heroNextBtn");
  if (heroPrevBtn) heroPrevBtn.addEventListener("click", () => setHeroSlide(currentHeroSlide - 1));
  if (heroNextBtn) heroNextBtn.addEventListener("click", () => setHeroSlide(currentHeroSlide + 1));

  heroIndicatorBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.slide || 0);
      setHeroSlide(idx);
    });
  });

  if (heroIndicatorBtns.length) {
    resetHeroIndicators(0);
    heroLastTick = performance.now();
    heroRafId = requestAnimationFrame(tickHeroAutoplay);
  }

  /* ------------------------------------------------------------------------
     4. Tab Switchers (Animated Underline + Filtering)
     ------------------------------------------------------------------------ */
  function positionTabBar(switcher) {
    const activeBtn = switcher.querySelector(".tab-btn.is-active");
    const bar = switcher.querySelector(".tab-active-bar");
    const list = switcher.querySelector(".tab-list");
    const track = switcher.querySelector(".tab-track");
    if (!activeBtn || !bar || !list) return;

    if (track) {
      track.style.width = `${list.scrollWidth}px`;
    }
    const left = activeBtn.offsetLeft;
    const width = activeBtn.offsetWidth;
    bar.style.width = `${width}px`;
    bar.style.transform = `translateX(${left}px)`;
  }

  const categoryCardsEquipment = [
    { title: "Rowing Machine", img: "./assets/cat-rowers.png", frameClass: "frame-rowers", cropClass: "crop-rowers" },
    { title: "Exercise Bike", img: "./assets/cat-bikes.png", frameClass: "frame-bikes", cropClass: "crop-bikes" },
    { title: "Walking Pad", img: "./assets/cat-walkingpad.png", frameClass: "frame-walkingpad", cropClass: "crop-walkingpad" },
    { title: "Strength", img: "./assets/cat-strength.jpg", frameClass: "frame-strength", cropClass: "crop-strength" },
    { title: "Essential", img: "./assets/cat-essential.png", frameClass: "frame-essential", cropClass: "crop-essential" },
  ];

  const categoryCardsGoal = [
    { title: "Full-Body Rowing", img: "./assets/cat-rowers.png", frameClass: "frame-rowers", cropClass: "crop-rowers" },
    { title: "Fat Burn HIIT", img: "./assets/cat-bikes.png", frameClass: "frame-bikes", cropClass: "crop-bikes" },
    { title: "Daily Steps", img: "./assets/cat-walkingpad.png", frameClass: "frame-walkingpad", cropClass: "crop-walkingpad" },
    { title: "Home Strength", img: "./assets/cat-strength.jpg", frameClass: "frame-strength", cropClass: "crop-strength" },
    { title: "Active Recovery", img: "./assets/cat-essential.png", frameClass: "frame-essential", cropClass: "crop-essential" },
  ];

  function renderCategoryTab(tabName) {
    const grid = document.getElementById("categoryGrid");
    if (!grid) return;
    grid.setAttribute("data-active-tab", tabName);
    const items = tabName === "goal" ? categoryCardsGoal : categoryCardsEquipment;
    const titles = grid.querySelectorAll(".category-card-title");
    titles.forEach((el, i) => {
      if (items[i]) el.textContent = items[i].title;
    });
  }

  const momentsBySpace = {
    garage: [
      {
        title: "Morning Wake-up",
        desc: "Kickstart the day with a full-body rowing session in your garage studio.",
        img: "./assets/moment-garage-1.jpg",
      },
      {
        title: "After-work Reset",
        desc: "Shake off the day with high-intensity treadmill intervals on cushioned decks.",
        img: "./assets/moment-garage-2.jpg",
      },
      {
        title: "Weekend Strength",
        desc: "Build real power with heavy-duty compound lifts on your home Smith rack.",
        img: "./assets/moment-garage-3.jpg",
      },
    ],
    bedroom: [
      {
        title: "Quiet Morning Walk",
        desc: "Whisper-quiet under-desk stride before your first meeting.",
        img: "./assets/moment-bedroom-1.jpg",
      },
      {
        title: "Evening Wind-Down",
        desc: "Low-impact cycling that clears the mind without disturbing the home.",
        img: "./assets/moment-bedroom-2.jpg",
      },
      {
        title: "Active Recovery",
        desc: "Loosen tight muscles with gentle vibration recovery before sleep.",
        img: "./assets/moment-bedroom-3.jpg",
      },
    ],
    "living-room": [
      {
        title: "Living Room Studio",
        desc: "Furniture-grade wood and sleek matte steel crafted for modern interiors.",
        img: "./assets/cat-lifestyle-rowers.jpg",
      },
      {
        title: "Family Challenge",
        desc: "Sync live leaderboards to your TV through the MERACH App.",
        img: "./assets/cat-lifestyle-bikes.jpg",
      },
      {
        title: "Weekend Endurance",
        desc: "Scenic interactive routes from the comfort of your sofa view.",
        img: "./assets/cat-lifestyle-walkingpad.jpg",
      },
    ],
  };

  function renderMomentsTab(space) {
    const data = momentsBySpace[space] || momentsBySpace.garage;
    const cards = document.querySelectorAll("#momentsTrack .moment-card");
    cards.forEach((card, i) => {
      if (!data[i]) return;
      card.setAttribute("data-space", space);
      const titleEl = card.querySelector(".moment-title");
      const desc = card.querySelector(".moment-desc");
      const img = card.querySelector(".moment-img");
      if (titleEl) titleEl.textContent = data[i].title;
      if (desc) desc.textContent = data[i].desc;
      if (img && data[i].img) {
        img.src = data[i].img;
        img.alt = data[i].title;
      }
    });
  }

  const allTabSwitchers = Array.from(document.querySelectorAll(".tab-switcher"));
  allTabSwitchers.forEach((switcher) => {
    const group = switcher.dataset.tabs;
    const buttons = Array.from(switcher.querySelectorAll(".tab-btn"));

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
        positionTabBar(switcher);

        const tabVal = btn.dataset.tab;
        if (group === "category") {
          renderCategoryTab(tabVal);
        } else if (group === "moments") {
          renderMomentsTab(tabVal);
        } else if (group === "reviews") {
          const vp = document.getElementById("reviewsViewport");
          if (vp) {
            const targetScroll = tabVal === "consumers" ? Math.min(480, vp.scrollWidth / 4) : 0;
            vp.scrollTo({ left: targetScroll, behavior: "smooth" });
          }
        } else if (group === "guidance") {
          const cards = document.querySelectorAll("#guidanceTrack .blog-card");
          cards.forEach((card) => {
            const cat = card.dataset.blogCategory;
            const visible = tabVal === "all" || tabVal === "getting-started" || cat === tabVal;
            card.style.display = visible ? "" : "none";
          });
        }
      });
    });

    positionTabBar(switcher);
  });

  window.addEventListener("resize", () => {
    allTabSwitchers.forEach(positionTabBar);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      allTabSwitchers.forEach(positionTabBar);
    });
  }

  /* ------------------------------------------------------------------------
     5. Section 03 — P16 System Showcase Interactive Features
     ------------------------------------------------------------------------ */
  const systemFeatures = [
    {
      title: "Rock-Solid Safety",
      lead: "Heavy-duty steel.",
      desc: "A substantial steel foundation for your home strength setup.",
    },
    {
      title: "Natural Biomechanics",
      lead: "Precision cable geometry.",
      desc: "Dual independent arms follow your natural joint path for safer, deeper muscle activation.",
    },
    {
      title: "Gym-Grade Fluidity",
      lead: "Commercial pulley bearings.",
      desc: "Whisper-quiet, frictionless resistance engineered to stay smooth across every rep.",
    },
  ];

  let activeSystemIdx = 0;
  const featureItems = Array.from(document.querySelectorAll("#systemFeatureList .system-feature-item"));

  function setSystemFeature(idx) {
    activeSystemIdx = ((idx % systemFeatures.length) + systemFeatures.length) % systemFeatures.length;
    featureItems.forEach((item, i) => {
      const expanded = i === activeSystemIdx;
      item.classList.toggle("is-expanded", expanded);
      item.setAttribute("aria-expanded", String(expanded));
    });
  }

  featureItems.forEach((item, idx) => {
    item.addEventListener("click", () => setSystemFeature(idx));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setSystemFeature(idx);
      }
    });
  });

  const systemPrevBtn = document.getElementById("systemPrevBtn");
  const systemNextBtn = document.getElementById("systemNextBtn");
  if (systemPrevBtn) systemPrevBtn.addEventListener("click", () => setSystemFeature(activeSystemIdx - 1));
  if (systemNextBtn) systemNextBtn.addEventListener("click", () => setSystemFeature(activeSystemIdx + 1));

  // Mobile pills toggle detail popover (starts hidden to match Figma mobile initial view)
  const mobilePills = Array.from(document.querySelectorAll("#systemMobilePills .system-mobile-pill"));
  const mobileFeatureDetail = document.getElementById("mobileFeatureDetail");
  const mobileFeatureLead = document.getElementById("mobileFeatureLead");
  const mobileFeatureDesc = document.getElementById("mobileFeatureDesc");
  let activeMobilePill = null;

  mobilePills.forEach((pill, idx) => {
    pill.addEventListener("click", () => {
      if (activeMobilePill === idx) {
        activeMobilePill = null;
        pill.classList.remove("is-active");
        if (mobileFeatureDetail) mobileFeatureDetail.hidden = true;
        return;
      }
      activeMobilePill = idx;
      mobilePills.forEach((p, i) => p.classList.toggle("is-active", i === idx));
      if (mobileFeatureLead) mobileFeatureLead.textContent = systemFeatures[idx].lead;
      if (mobileFeatureDesc) mobileFeatureDesc.textContent = systemFeatures[idx].desc;
      if (mobileFeatureDetail) mobileFeatureDetail.hidden = false;
    });
  });

  // Showcase Variant Switcher (Variant A / Variant B / Original)
  const showcaseSection = document.getElementById("system-showcase");
  if (showcaseSection) {
    const variantBtns = Array.from(showcaseSection.querySelectorAll(".variant-chip"));
    const variantPanels = Array.from(showcaseSection.querySelectorAll(".system-variant-panel"));

    variantBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.variant;
        showcaseSection.setAttribute("data-showcase-variant", target);
        variantBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        variantPanels.forEach((panel) => {
          panel.classList.toggle("is-active", panel.dataset.panel === target);
        });
      });
    });

    // Variant A: Interactive Hardware Hotspots + Focal Camera Zoom + Bottom Spec Dock
    const svaData = [
      {
        index: "01 / 03",
        metric: "1,200 LB Load",
        title: "Rock-Solid Safety",
        desc: "Heavy-duty 11-gauge commercial steel frame engineered as a permanent foundation for home strength training.",
        origin: "65% 60%",
        scale: 1.85,
        zoomLabel: "1.85× Focus · Steel Frame",
        img: "./assets/p16-spot-safety.jpg",
        imgAlt: "MERACH P16 11-Gauge Steel Frame",
      },
      {
        index: "02 / 03",
        metric: "180° Dual Arc",
        title: "Natural Biomechanics",
        desc: "Dual independent swivel arms follow your natural joint path for safer, deeper muscle activation across 100+ exercises.",
        origin: "46% 47%",
        scale: 1.75,
        zoomLabel: "1.75× Focus · Cable Arc",
        img: "./assets/p16-spot-biomechanics.jpg",
        imgAlt: "MERACH P16 180-Degree Dual Cable Pulley Arm",
      },
      {
        index: "03 / 03",
        metric: "<42 dB Glide",
        title: "Gym-Grade Fluidity",
        desc: "Precision-machined CNC aluminum pulleys and sealed bearings deliver whisper-quiet, frictionless travel on every rep.",
        origin: "65% 32%",
        scale: 2.05,
        zoomLabel: "2.05× Focus · CNC Pulleys",
        img: "./assets/p16-spot-fluidity.jpg",
        imgAlt: "MERACH P16 Commercial Weight Stack & Bearings",
      },
    ];

    const svaSpots = Array.from(showcaseSection.querySelectorAll(".sva-hotspot"));
    const svaTabs = Array.from(showcaseSection.querySelectorAll(".sva-tab"));
    const svaCameraLayer = document.getElementById("svaCameraLayer");
    const svaZoomBadge = document.getElementById("svaZoomBadge");
    const svaZoomResetBtn = document.getElementById("svaZoomResetBtn");
    const svaCalloutImg = document.getElementById("svaCalloutImg");
    const svaCalloutIndex = document.getElementById("svaCalloutIndex");
    const svaCalloutMetric = document.getElementById("svaCalloutMetric");
    const svaCalloutTitle = document.getElementById("svaCalloutTitle");
    const svaCalloutDesc = document.getElementById("svaCalloutDesc");
    let svaCurrentIdx = 0;
    let svaIsZoomed = false;

    function resetVariantAZoom() {
      svaIsZoomed = false;
      if (svaCameraLayer) {
        svaCameraLayer.style.transformOrigin = "58% 50%";
        svaCameraLayer.style.transform = "scale(1)";
        svaCameraLayer.style.setProperty("--sva-inv-scale", "1");
      }
      if (svaZoomBadge) svaZoomBadge.textContent = "1.0× Full View";
    }

    function setVariantASpot(idx, shouldZoom = true) {
      svaCurrentIdx = idx;
      const item = svaData[idx] || svaData[0];
      svaSpots.forEach((el, i) => el.classList.toggle("is-active", i === idx));
      svaTabs.forEach((el, i) => {
        el.classList.toggle("is-active", i === idx);
        el.setAttribute("aria-selected", String(i === idx));
      });
      if (svaCalloutImg && item.img) {
        svaCalloutImg.src = item.img;
        svaCalloutImg.alt = item.imgAlt || item.title;
      }
      if (svaCalloutIndex) svaCalloutIndex.textContent = item.index;
      if (svaCalloutMetric) svaCalloutMetric.textContent = item.metric;
      if (svaCalloutTitle) svaCalloutTitle.textContent = item.title;
      if (svaCalloutDesc) svaCalloutDesc.textContent = item.desc;

      if (shouldZoom && svaCameraLayer) {
        svaIsZoomed = true;
        svaCameraLayer.style.transformOrigin = item.origin;
        svaCameraLayer.style.transform = `scale(${item.scale})`;
        svaCameraLayer.style.setProperty("--sva-inv-scale", (1 / item.scale).toFixed(3));
        if (svaZoomBadge) svaZoomBadge.textContent = item.zoomLabel;
      } else {
        resetVariantAZoom();
      }
    }

    svaSpots.forEach((btn) => btn.addEventListener("click", () => setVariantASpot(Number(btn.dataset.spot || 0), true)));
    svaTabs.forEach((btn) => btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.spot || 0);
      if (svaIsZoomed && svaCurrentIdx === idx) {
        resetVariantAZoom();
      } else {
        setVariantASpot(idx, true);
      }
    }));
    if (svaZoomResetBtn) svaZoomResetBtn.addEventListener("click", resetVariantAZoom);
    setVariantASpot(0, false);

    // Variant B: Split Dark Engineering Showcase
    const svbData = [
      { label: "Frame Load Capacity", value: "1,200 LB", transform: "scale(1.02) translate(0, 0)" },
      { label: "Cable Articulation", value: "180° Dual Arc", transform: "scale(1.07) translate(3%, -2%)" },
      { label: "Pulley Acoustic Rating", value: "<42 dB Whisper", transform: "scale(1.1) translate(-4%, 4%)" },
    ];

    const svbItems = Array.from(showcaseSection.querySelectorAll(".svb-item"));
    const svbMediaWrap = document.getElementById("svbMediaWrap");
    const svbSpecLabel = document.getElementById("svbSpecLabel");
    const svbSpecValue = document.getElementById("svbSpecValue");

    function setVariantBStep(idx) {
      const item = svbData[idx] || svbData[0];
      svbItems.forEach((el, i) => {
        el.classList.toggle("is-active", i === idx);
        el.setAttribute("aria-selected", String(i === idx));
      });
      if (svbSpecLabel) svbSpecLabel.textContent = item.label;
      if (svbSpecValue) svbSpecValue.textContent = item.value;
      if (svbMediaWrap) svbMediaWrap.style.transform = item.transform;
    }

    svbItems.forEach((btn) => btn.addEventListener("click", () => setVariantBStep(Number(btn.dataset.step || 0))));
  }

  /* ------------------------------------------------------------------------
     6. Horizontal Carousels with Progress & Arrows (Sections 05 & 11)
     ------------------------------------------------------------------------ */
  function setupHorizontalCarousel(viewportId, prevBtnId, nextBtnId, progressId, cardSelector) {
    const viewport = document.getElementById(viewportId);
    const prevBtn = document.getElementById(prevBtnId);
    const nextBtn = document.getElementById(nextBtnId);
    const indicator = document.getElementById(progressId);
    if (!viewport || !prevBtn || !nextBtn || !indicator) return;

    function getStep() {
      const card = viewport.querySelector(cardSelector);
      return card ? card.offsetWidth + 16 : 540;
    }

    function updateState() {
      const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
      const ratio = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
      const trackWidth = indicator.parentElement ? indicator.parentElement.clientWidth : 792;
      const barWidth = indicator.offsetWidth || 177;
      const maxShift = Math.max(0, trackWidth - barWidth);
      indicator.style.transform = `translateX(${ratio * maxShift}px)`;

      prevBtn.classList.toggle("is-muted", viewport.scrollLeft <= 2);
      nextBtn.classList.toggle("is-muted", viewport.scrollLeft >= maxScroll - 2);
    }

    prevBtn.addEventListener("click", () => {
      viewport.scrollBy({ left: -getStep(), behavior: "smooth" });
    });

    nextBtn.addEventListener("click", () => {
      viewport.scrollBy({ left: getStep(), behavior: "smooth" });
    });

    viewport.addEventListener("scroll", updateState, { passive: true });
    window.addEventListener("resize", updateState);
    updateState();
  }

  setupHorizontalCarousel("momentsViewport", "momentsPrevBtn", "momentsNextBtn", "momentsProgress", ".moment-card");
  setupHorizontalCarousel("guidanceViewport", "guidancePrevBtn", "guidanceNextBtn", "guidanceProgress", ".blog-card:not(.blog-card-featured)");

  /* ------------------------------------------------------------------------
     7. Guide Preview Buttons (Review Stories handled via #reviewModal below)
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".blog-read-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      infoModalTitle.textContent = btn.dataset.guideTitle || "Training Guide";
      infoModalBody.textContent = btn.dataset.guideSummary || "";
      openModal(infoModal);
    });
  });

  /* ------------------------------------------------------------------------
     8. Footer Newsletter Form & Mobile Accordions
     ------------------------------------------------------------------------ */
  const newsletterForm = document.getElementById("newsletterForm");
  const newsletterEmail = document.getElementById("newsletterEmail");
  const newsletterConsent = document.getElementById("newsletterConsent");

  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = (newsletterEmail.value || "").trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast("Please enter a valid email address.");
        newsletterEmail.focus();
        return;
      }
      if (!newsletterConsent.checked) {
        showToast("Please confirm the privacy policy consent checkbox.");
        return;
      }
      newsletterEmail.value = "";
      newsletterConsent.checked = false;
      showToast("Thanks for subscribing to MERACH updates!");
    });
  }

  document.querySelectorAll("[data-accordion]").forEach((col) => {
    const headingBtn = col.querySelector(".footer-col-heading");
    if (!headingBtn) return;
    headingBtn.addEventListener("click", () => {
      if (window.innerWidth > 767) return;
      const isOpen = col.classList.toggle("is-open");
      headingBtn.setAttribute("aria-expanded", String(isOpen));
    });
  });

  const localeBtn = document.getElementById("localeBtn");
  if (localeBtn) {
    localeBtn.addEventListener("click", () => {
      showToast("Current region: United States (English)");
    });
  }
  /* ------------------------------------------------------------------------
     9. Reviews Seamless Horizontal Auto-Scroll + Drag / Swipe
     ------------------------------------------------------------------------ */
  const reviewsViewport = document.getElementById("reviewsViewport");
  const reviewsTrack = document.getElementById("reviewsTrack");

  if (reviewsViewport && reviewsTrack) {
    const reviewStories = [
      {
        reviewer: "Liam Wilson",
        avatar: "./assets/review-liam-avatar.png",
        heroImg: "./assets/review-liam-bg.png",
        headline: "5/5 — Commercial-Grade Strength Right At Home",
        date: "Reviewed in the United States on November 12, 2026",
        durationSec: 46,
        helpful: 42,
        intro: "With MERACH, staying active fits effortlessly into my home training schedule. No need to rush to the gym or wait for equipment slots — I walk into my garage and hit heavy squats, cable flies, and lat pulldowns on one rock-solid footprint.",
        pros: [
          ["Rock-Solid 11-Gauge Steel:", "Zero wobble even when loading heavy barbell squats or fast dual-tower cable crossovers."],
          ["1:1 & 2:1 Ratio Flexibility:", "Switching between heavy back rows and lighter isolation movements takes seconds."],
          ["Whisper-Quiet CNC Pulleys:", "Smooth travel early in the morning without waking anyone in the house."],
        ],
        notes: [
          ["Two-Person Assembly Recommended:", "Because the steel uprights are genuinely commercial weight, having a second pair of hands makes setup fast and easy."],
        ],
        product: {
          title: "MERACH P16 Strength System",
          desc: "Commercial 11-gauge Smith rack with dual 180° pulley towers for full-body home strength progression and safe solo lifting.",
          img: "./assets/cat-strength.jpg",
          href: "#system-showcase",
        },
      },
      {
        reviewer: "Ethan Carter",
        avatar: "./assets/review-ethan-avatar.png",
        heroImg: "./assets/review-ethan-bg.png",
        headline: "5/5 — 20-Minute Full-Body Rowing That Sticks",
        date: "Reviewed in the United States on October 28, 2026",
        durationSec: 52,
        helpful: 37,
        intro: "With MERACH, staying active feels like a natural part of being at home. Even on busy days, I can make time to move. No need to rush to the gym or fight for equipment slots.",
        pros: [
          ["Natural Water Resistance:", "The sound and smooth catch feel just like rowing on open water, scaling effortlessly with your stroke power."],
          ["Free MERACH App Sync:", "Split times, stroke rate, and scenic guided courses connect instantly with no mandatory monthly fee."],
          ["Upright Storage:", "Stands vertically against the wall in seconds so our living room stays clean."],
        ],
        notes: [
          ["Water Level Tuning:", "Start near the medium fill line for 20-minute endurance sessions before topping up for heavy intervals."],
        ],
        product: {
          title: "NovaRow 950 Water Rower",
          desc: "Solid wood water rower engaging 86% of muscles in 20 minutes with smooth natural resistance and live MERACH App telemetry.",
          img: "./assets/cat-rowers.png",
          href: "#training-goals",
        },
      },
      {
        reviewer: "Sophia Harris",
        avatar: "./assets/review-sophia-avatar.png",
        heroImg: "./assets/review-sophia-bg.png",
        headline: "5/5 — Effortless 10,000 Steps Every Workday",
        date: "Reviewed in the United States on November 4, 2026",
        durationSec: 39,
        helpful: 51,
        intro: "MERACH makes it easier to keep moving, even on my busiest days. I can fit in a quick session before work or unwind with a steady walk in the evening while catching up on shows.",
        pros: [
          ["Ultra-Quiet Motor:", "Quiet enough to take Zoom calls while walking at 2.2 mph without anyone noticing."],
          ["Joint-Friendly Cushioning:", "Noticeably softer on knees and ankles than walking on concrete outdoors."],
          ["Zero-Clutter Footprint:", "Rolls right under the sofa or standing desk when I finish."],
        ],
        notes: [
          ["Auto-Sync Tracking:", "Keep the MERACH App open during long walking blocks to log daily step streaks automatically."],
        ],
        product: {
          title: "UltraWalk W60 Plus",
          desc: "Whisper-quiet cushioned walking pad built for effortless daily steps under your desk or in the living room anytime.",
          img: "./assets/cat-walkingpad.png",
          href: "#training-goals",
        },
      },
      {
        reviewer: "Olivia Bennett",
        avatar: "./assets/review-olivia-bg.png",
        heroImg: "./assets/review-olivia-bg.png",
        headline: "5/5 — Silent Magnetic HIIT Rides Without Subscriptions",
        date: "Reviewed in the United States on October 19, 2026",
        durationSec: 44,
        helpful: 29,
        intro: "Since bringing MERACH home, exercise has become a regular part of my routine. Whenever I have a little free time, I can get moving in a space where I feel completely comfortable.",
        pros: [
          ["Auto-Adjusting Resistance:", "Resistance tracks instructor cues in the free MERACH App so I stay focused on cadence."],
          ["Apartment-Safe Silence:", "Magnetic belt drive stays whisper-quiet even during out-of-the-saddle sprints."],
          ["Fast 4-Way Seat Fit:", "Switches cleanly between my setup and my partner’s height in under 15 seconds."],
        ],
        notes: [
          ["Mat Pairing:", "Using a thin floor mat underneath keeps hardwood spotless during sweaty interval rides."],
        ],
        product: {
          title: "S26 Aura Exercise Bike",
          desc: "Auto-adjusting magnetic spin bike designed for joint-safe HIIT calorie burn with free guided indoor cycling classes.",
          img: "./assets/cat-bikes.png",
          href: "#training-goals",
        },
      },
      {
        reviewer: "Liam Wilson",
        avatar: "./assets/review-liam-avatar.png",
        heroImg: "./assets/review-liam-bg.png",
        headline: "5/5 — Studio Interval Running With 15% Auto-Incline",
        date: "Reviewed in the United States on November 18, 2026",
        durationSec: 48,
        helpful: 34,
        intro: "No need to rush to the gym or fight for equipment slots. Every workout starts right on time in my own home studio — whether it’s a quick 15% incline power walk or tempo run intervals.",
        pros: [
          ["Responsive 15% Auto-Incline:", "Smooth elevation transitions make hill intervals genuinely challenging without pounding joints."],
          ["Cushioned 7-Layer Belt:", "Stable deck feel at faster paces with low vibration across wood floors."],
          ["Easy Soft-Drop Folding:", "Folds cleanly upright between sessions to reclaim garage and living space."],
        ],
        notes: [
          ["Cardio + Strength Pairing:", "Pairs directly with MERACH P16 in one unified App so aerobic and strength volume track together."],
        ],
        product: {
          title: "MERACH T12 Treadmill",
          desc: "Auto-incline cushioned folding treadmill delivering studio-grade interval running right at home with whisper-quiet drive.",
          img: "./assets/cat-treadmills.png",
          href: "#training-goals",
        },
      },
    ];

    // Tag original cards with story index before cloning for seamless infinite loop
    const originalCards = Array.from(reviewsTrack.children);
    originalCards.forEach((card, idx) => {
      card.dataset.reviewIdx = String(idx % reviewStories.length);
      const clone = card.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      reviewsTrack.appendChild(clone);
    });

    // Modal DOM refs & interactive playback state
    const rmHeroImg = document.getElementById("rmHeroImg");
    const rmAvatarImg = document.getElementById("rmAvatarImg");
    const rmReviewerName = document.getElementById("rmReviewerName");
    const rmReviewHeadline = document.getElementById("rmReviewHeadline");
    const rmReviewDate = document.getElementById("rmReviewDate");
    const rmReviewContent = document.getElementById("rmReviewContent");
    const rmProductLink = document.getElementById("rmProductLink");
    const rmProductImg = document.getElementById("rmProductImg");
    const rmProductTitle = document.getElementById("rmProductTitle");
    const rmProductDesc = document.getElementById("rmProductDesc");
    const rmShopBtn = document.getElementById("rmShopBtn");
    const rmPrevBtn = document.getElementById("rmPrevBtn");
    const rmNextBtn = document.getElementById("rmNextBtn");
    const rmHelpfulBtn = document.getElementById("rmHelpfulBtn");
    const rmHelpfulCount = document.getElementById("rmHelpfulCount");
    const rmPlayToggleBtn = document.getElementById("rmPlayToggleBtn");
    const rmScrubTrack = document.getElementById("rmScrubTrack");
    const rmScrubFill = document.getElementById("rmScrubFill");
    const rmScrubThumb = document.getElementById("rmScrubThumb");
    const rmTimeReadout = document.getElementById("rmTimeReadout");
    const rmCcBtn = document.getElementById("rmCcBtn");
    const rmMuteBtn = document.getElementById("rmMuteBtn");

    let activeReviewIdx = 0;
    let rmPlaying = true;
    let rmProgressPct = 24;
    const rmVotedSet = new Set();

    function syncRmPlayerUI() {
      const story = reviewStories[activeReviewIdx] || reviewStories[0];
      const clamped = Math.max(0, Math.min(100, rmProgressPct));
      const remSec = Math.max(0, Math.round(story.durationSec * (1 - clamped / 100)));
      const mm = Math.floor(remSec / 60);
      const ss = String(remSec % 60).padStart(2, "0");
      if (rmScrubFill) rmScrubFill.style.width = `${clamped}%`;
      if (rmScrubThumb) rmScrubThumb.style.left = `${clamped}%`;
      if (rmScrubTrack) rmScrubTrack.setAttribute("aria-valuenow", String(Math.round(clamped)));
      if (rmTimeReadout) rmTimeReadout.textContent = `-${mm}:${ss}`;
      if (rmPlayToggleBtn) {
        const pauseIcon = rmPlayToggleBtn.querySelector(".rm-icon-pause");
        const playIcon = rmPlayToggleBtn.querySelector(".rm-icon-play");
        if (pauseIcon) pauseIcon.hidden = !rmPlaying;
        if (playIcon) playIcon.hidden = rmPlaying;
        rmPlayToggleBtn.setAttribute("aria-label", rmPlaying ? "Pause video" : "Play video");
      }
    }

    function renderReviewModal(idx) {
      activeReviewIdx = ((idx % reviewStories.length) + reviewStories.length) % reviewStories.length;
      const story = reviewStories[activeReviewIdx];
      rmPlaying = true;
      rmProgressPct = 22;

      if (rmHeroImg) {
        rmHeroImg.src = story.heroImg;
        rmHeroImg.alt = `${story.reviewer} using ${story.product.title}`;
      }
      if (rmAvatarImg) {
        rmAvatarImg.src = story.avatar;
        rmAvatarImg.alt = story.reviewer;
      }
      if (rmReviewerName) rmReviewerName.textContent = story.reviewer;
      if (rmReviewHeadline) rmReviewHeadline.textContent = story.headline;
      if (rmReviewDate) rmReviewDate.textContent = story.date;
      if (rmReviewContent) {
        rmReviewContent.innerHTML = `
          <p>${story.intro}</p>
          <p class="rm-review-subheading">Pros:</p>
          <ul class="rm-review-list">
            ${story.pros.map(([k, v]) => `<li><strong>${k}</strong> ${v}</li>`).join("")}
          </ul>
          <p class="rm-review-subheading">Notes:</p>
          <ul class="rm-review-list">
            ${story.notes.map(([k, v]) => `<li><strong>${k}</strong> ${v}</li>`).join("")}
          </ul>
        `;
      }
      if (rmProductImg) {
        rmProductImg.src = story.product.img;
        rmProductImg.alt = story.product.title;
      }
      if (rmProductTitle) rmProductTitle.textContent = story.product.title;
      if (rmProductDesc) rmProductDesc.textContent = story.product.desc;
      if (rmProductLink) rmProductLink.setAttribute("href", story.product.href);
      if (rmShopBtn) rmShopBtn.setAttribute("href", story.product.href);

      const voted = rmVotedSet.has(activeReviewIdx);
      if (rmHelpfulBtn) rmHelpfulBtn.classList.toggle("is-voted", voted);
      if (rmHelpfulCount) rmHelpfulCount.textContent = String(story.helpful + (voted ? 1 : 0));
      syncRmPlayerUI();
    }

    if (rmPrevBtn) rmPrevBtn.addEventListener("click", () => renderReviewModal(activeReviewIdx - 1));
    if (rmNextBtn) rmNextBtn.addEventListener("click", () => renderReviewModal(activeReviewIdx + 1));

    if (rmPlayToggleBtn) {
      rmPlayToggleBtn.addEventListener("click", () => {
        rmPlaying = !rmPlaying;
        syncRmPlayerUI();
      });
    }

    if (rmScrubTrack) {
      rmScrubTrack.addEventListener("click", (e) => {
        const rect = rmScrubTrack.getBoundingClientRect();
        rmProgressPct = ((e.clientX - rect.left) / rect.width) * 100;
        syncRmPlayerUI();
      });
    }

    if (rmCcBtn) {
      rmCcBtn.addEventListener("click", () => {
        const next = !rmCcBtn.classList.contains("is-active");
        rmCcBtn.classList.toggle("is-active", next);
        rmCcBtn.setAttribute("aria-pressed", String(next));
      });
    }

    if (rmMuteBtn) {
      rmMuteBtn.addEventListener("click", () => {
        const muted = rmMuteBtn.getAttribute("aria-pressed") === "true";
        rmMuteBtn.setAttribute("aria-pressed", String(!muted));
        rmMuteBtn.style.opacity = !muted ? "0.5" : "0.92";
      });
    }

    if (rmHelpfulBtn) {
      rmHelpfulBtn.addEventListener("click", () => {
        if (rmVotedSet.has(activeReviewIdx)) rmVotedSet.delete(activeReviewIdx);
        else rmVotedSet.add(activeReviewIdx);
        renderReviewModal(activeReviewIdx);
      });
    }

    [rmProductLink, rmShopBtn].forEach((link) => {
      if (link) link.addEventListener("click", closeAllModals);
    });

    document.addEventListener("keydown", (e) => {
      if (!reviewModal || reviewModal.hidden) return;
      if (e.key === "ArrowLeft") renderReviewModal(activeReviewIdx - 1);
      if (e.key === "ArrowRight") renderReviewModal(activeReviewIdx + 1);
    });

    // Subtle simulated video timeline progression while modal is open & playing
    setInterval(() => {
      if (reviewModal && !reviewModal.hidden && rmPlaying) {
        rmProgressPct = (rmProgressPct + 1.5) % 100;
        syncRmPlayerUI();
      }
    }, 650);

    // Event delegation: clicking any review media stage or play button opens #reviewModal
    reviewsTrack.addEventListener("click", (e) => {
      if (e.target.closest(".review-product-bar")) return;
      const stage = e.target.closest(".review-media-stage") || e.target.closest(".play-btn");
      if (!stage || reviewsViewport.dataset.justDragged === "1") return;
      const card = stage.closest(".review-card");
      const idx = Number(card?.dataset.reviewIdx || 0);
      renderReviewModal(idx);
      openModal(reviewModal);
    });

    let isPaused = false;
    let isDragging = false;
    let dragMoved = false;
    let startX = 0;
    let startScrollLeft = 0;
    let subPixel = 0;

    reviewsViewport.addEventListener("mouseenter", () => { isPaused = true; });
    reviewsViewport.addEventListener("mouseleave", () => {
      isPaused = false;
      isDragging = false;
      reviewsViewport.classList.remove("is-dragging");
    });

    reviewsViewport.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".play-btn") || e.target.closest(".review-product-bar")) return;
      isDragging = true;
      dragMoved = false;
      startX = e.clientX;
      startScrollLeft = reviewsViewport.scrollLeft;
      reviewsViewport.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) dragMoved = true;
      reviewsViewport.scrollLeft = startScrollLeft - dx;
    });

    window.addEventListener("pointerup", () => {
      if (!isDragging) return;
      isDragging = false;
      reviewsViewport.classList.remove("is-dragging");
      if (dragMoved) {
        reviewsViewport.dataset.justDragged = "1";
        setTimeout(() => { reviewsViewport.dataset.justDragged = "0"; }, 80);
      }
    });

    reviewsViewport.addEventListener("touchstart", () => { isPaused = true; }, { passive: true });
    reviewsViewport.addEventListener("touchend", () => {
      setTimeout(() => { isPaused = false; }, 1600);
    }, { passive: true });

    function tickReviewsScroll() {
      if (!isPaused && !isDragging && !document.hidden) {
        const halfWidth = reviewsTrack.scrollWidth / 2;
        if (halfWidth > 0) {
          subPixel += 0.65;
          if (subPixel >= 1) {
            const step = Math.floor(subPixel);
            subPixel -= step;
            reviewsViewport.scrollLeft += step;
            if (reviewsViewport.scrollLeft >= halfWidth) {
              reviewsViewport.scrollLeft -= halfWidth;
            }
          }
        }
      }
      requestAnimationFrame(tickReviewsScroll);
    }
    requestAnimationFrame(tickReviewsScroll);
  }
  /* ------------------------------------------------------------------------
     10. Training Goals — 2 Interactive Operational Recommendation Variants
     ------------------------------------------------------------------------ */
  const goalsSection = document.getElementById("training-goals");
  if (goalsSection) {
    // Variant switcher (方案 1 / 方案 2 / 原版)
    const gVariantBtns = Array.from(goalsSection.querySelectorAll("[data-goals-target]"));
    const gVariantPanels = Array.from(goalsSection.querySelectorAll("[data-goals-panel]"));
    gVariantBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.goalsTarget;
        goalsSection.setAttribute("data-goals-variant", target);
        gVariantBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        gVariantPanels.forEach((p) => {
          p.classList.toggle("is-active", p.dataset.goalsPanel === target);
        });
      });
    });

    // ---- Goals Variant 1: Interactive Goal Cards + Curated Recommendation Shelf ----
    const gv1Catalog = {
      "weight-loss": {
        hook: "Free MERACH App · 28-Day Fat-Burn Plan",
        title: "Recommended For Weight Loss",
        desc: "High-efficiency, low-impact cardio machines engineered to maximize daily calorie burn in just 20 minutes at home.",
        cta: "Explore Weight Loss Plan",
        products: [
          {
            name: "S26 Aura Exercise Bike",
            price: "$399",
            tag: "Best For HIIT Burn",
            spec: "Auto-Magnetic · <40 dB",
            reason: "Guided interval rides with auto-adjusting resistance push fat-burn zones without stressing your knees.",
            img: "./assets/cat-lifestyle-bikes.jpg",
          },
          {
            name: "UltraWalk W60 Plus",
            price: "$349",
            tag: "Best For Daily Steps",
            spec: "Cushioned Deck · Compact",
            reason: "Hit 10,000 steps effortlessly while working or watching TV — slides neatly under your bed or sofa.",
            img: "./assets/cat-lifestyle-walkingpad.jpg",
          },
          {
            name: "NovaRow 950 Water Rower",
            price: "$499",
            tag: "86% Muscle Burn",
            spec: "Full-Body · Solid Wood",
            reason: "Burns more calories per minute than single-joint cardio while toning core, back, and legs together.",
            img: "./assets/cat-lifestyle-rowers.jpg",
          },
        ],
      },
      recovery: {
        hook: "HSA/FSA Eligible · Save ~30% With Pre-Tax Funds",
        title: "Recommended For Recovery & Rehab",
        desc: "Gentle, joint-safe home systems designed to improve circulation, loosen tight muscles, and rebuild mobility at your own pace.",
        cta: "Explore Recovery Guide",
        products: [
          {
            name: "MERACH Vibration Plate",
            price: "$149",
            tag: "Gentle Circulation",
            spec: "10-Min Daily Relief",
            reason: "Low-frequency micro-vibrations activate lymphatic flow and ease lower-back or leg stiffness effortlessly.",
            img: "./assets/moment-bedroom-3.jpg",
          },
          {
            name: "UltraWalk W60 Plus",
            price: "$349",
            tag: "Joint-Safe Cushioned",
            spec: "Low-Impact Stride · 0.6 mph Start",
            reason: "Ultra-slow rehabilitation walking speed with shock-absorbing deck protects ankles, knees, and hips.",
            img: "./assets/moment-bedroom-1.jpg",
          },
          {
            name: "NovaRow 950 Water Rower",
            price: "$499",
            tag: "Zero-Impact Motion",
            spec: "Seated Fluid Resistance",
            reason: "Smooth, non-weight-bearing water resistance builds posture and back stability without impact jarring.",
            img: "./assets/cat-lifestyle-rowers.jpg",
          },
        ],
      },
      strength: {
        hook: "Cardio + Anaerobic Ecosystem · P16 Flagship",
        title: "Recommended For Home Strength",
        desc: "Commercial 11-gauge steel stability paired with MERACH cardio so you never need to piece together mismatched brands.",
        cta: "Explore P16 Strength",
        products: [
          {
            name: "MERACH P16 Strength System",
            price: "$1,999",
            tag: "All-In-One Smith Rack",
            spec: "1,200 LB · Dual 180° Towers",
            reason: "Switch seamlessly between 1:1 & 2:1 cable ratios, Smith barbell lifts, and pull-ups in one compact footprint.",
            img: "./assets/moment-garage-3.jpg",
          },
          {
            name: "P16 + NovaRow Pro Gym Set",
            price: "$2,298",
            tag: "Save $200 Bundle",
            spec: "Complete Cardio + Strength",
            reason: "Warm up on the water rower, lift heavy on P16 — one MERACH App tracks both sessions with unified warranty.",
            img: "./assets/system-banner-pc.png",
          },
          {
            name: "MERACH Vibration Plate",
            price: "$149",
            tag: "Post-Lift Recovery",
            spec: "Reduces Muscle Soreness",
            reason: "Pair 8 minutes after heavy strength sets to accelerate recovery before your next training day.",
            img: "./assets/cat-lifestyle-essential.jpg",
          },
        ],
      },
      endurance: {
        hook: "Auto-Resistance Sync · Live Scenic App Routes",
        title: "Recommended For Cardio Endurance",
        desc: "Sustained aerobic training hardware built for whisper-quiet daily miles, live cadence telemetry, and race preparation.",
        cta: "Explore Endurance Gear",
        products: [
          {
            name: "MERACH T12 Treadmill",
            price: "$599",
            tag: "Auto-Incline Intervals",
            spec: "Commercial Cushioned Deck",
            reason: "Consistent pacing and incline simulation build real road stamina in any weather.",
            img: "./assets/cat-lifestyle-treadmills.jpg",
          },
          {
            name: "NovaRow 950 Water Rower",
            price: "$499",
            tag: "20-Min Stamina Builder",
            spec: "Live Split Telemetry",
            reason: "Natural water flywheel scales smoothly with your stroke power for sustained aerobic conditioning.",
            img: "./assets/moment-garage-1.jpg",
          },
          {
            name: "S26 Aura Exercise Bike",
            price: "$399",
            tag: "45-Min Cadence Rides",
            spec: "Whisper Magnetic Drive",
            reason: "Zero-friction magnetic resistance stays cool and silent through long endurance sessions.",
            img: "./assets/moment-bedroom-2.jpg",
          },
        ],
      },
    };

    const gv1Tabs = Array.from(goalsSection.querySelectorAll(".gv1-goal-tab"));
    const gv1Hook = document.getElementById("gv1HookBadge");
    const gv1Title = document.getElementById("gv1ShelfTitle");
    const gv1Desc = document.getElementById("gv1ShelfDesc");
    const gv1Cta = document.getElementById("gv1ViewAllBtn");
    const gv1Grid = document.getElementById("gv1ProductsGrid");

    function renderGv1(goalKey) {
      const data = gv1Catalog[goalKey] || gv1Catalog["weight-loss"];
      gv1Tabs.forEach((t) => {
        const active = t.dataset.goal === goalKey;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      if (gv1Hook) gv1Hook.textContent = data.hook;
      if (gv1Title) gv1Title.textContent = data.title;
      if (gv1Desc) gv1Desc.textContent = data.desc;
      if (gv1Cta) gv1Cta.textContent = data.cta;
      if (gv1Grid) {
        gv1Grid.innerHTML = data.products
          .map(
            (p) => `
          <article class="gv1-prod-card">
            <div class="gv1-prod-media">
              <img src="${p.img}" alt="${p.name}" loading="lazy" />
              <span class="gv1-prod-tag">${p.tag}</span>
            </div>
            <div class="gv1-prod-body">
              <div class="gv1-prod-top">
                <h4 class="gv1-prod-name">${p.name}</h4>
                <span class="gv1-prod-price">${p.price}</span>
              </div>
              <p class="gv1-prod-reason">${p.reason}</p>
              <div class="gv1-prod-meta">
                <span class="gv1-prod-spec">${p.spec}</span>
                <a href="#footer" class="btn-pill btn-dark btn-sm">Shop Now</a>
              </div>
            </div>
          </article>`
          )
          .join("");
      }
    }

    gv1Tabs.forEach((tab) => {
      tab.addEventListener("click", () => renderGv1(tab.dataset.goal));
    });
    renderGv1("weight-loss");

    // ---- Goals Variant 2: Goal × 3-Tier Home Gym Selector (Feishu Consensus) ----
    const cardioSkus = {
      bike: { name: "S26 Aura Exercise Bike", price: 399, img: "./assets/cat-lifestyle-bikes.jpg", reason: "High-intensity magnetic resistance tailored for quiet, joint-safe home fat burn." },
      walkingpad: { name: "UltraWalk W60 Plus", price: 349, img: "./assets/cat-lifestyle-walkingpad.jpg", reason: "Cushioned, ultra-quiet daily walking deck built for effortless fat burn & recovery steps." },
      rower: { name: "NovaRow 950 Water Rower", price: 499, img: "./assets/cat-lifestyle-rowers.jpg", reason: "Zero-impact full-body water resistance engaging 86% of muscles in 20 minutes." },
      treadmill: { name: "MERACH T12 Treadmill", price: 599, img: "./assets/cat-lifestyle-treadmills.jpg", reason: "Auto-incline cushioned treadmill built for structured interval cardio at home." },
    };

    const goalLabels = {
      "weight-loss": "Weight Loss",
      recovery: "Recovery & Rehab",
      strength: "Home Strength",
    };

    const goalDefaultCardio = {
      "weight-loss": "bike",
      recovery: "walkingpad",
      strength: "rower",
    };

    let gv2Goal = null;
    let gv2Tier = null;
    let gv2Budget = null;
    let gv2Cardio = "bike";

    const gv2GoalBtns = Array.from(goalsSection.querySelectorAll("[data-gv2-goal]"));
    const gv2TierBtns = Array.from(goalsSection.querySelectorAll("[data-gv2-tier]"));
    const gv2SwapBtns = Array.from(goalsSection.querySelectorAll("[data-cardio]"));
    const gv2BudgetSlider = document.getElementById("gv2BudgetSlider");
    const gv2BudgetReadout = document.getElementById("gv2BudgetReadout");
    const gv2TickBtns = Array.from(goalsSection.querySelectorAll(".gv2-tick-btn"));
    const gv2CardioSwapBlock = document.getElementById("gv2CardioSwapBlock");
    const gv2GiftStage = document.getElementById("gv2GiftStage");
    const gv2RevealedContent = document.getElementById("gv2RevealedContent");
    const gv2ResetGiftBtn = document.getElementById("gv2ResetGiftBtn");
    const gv2SwapLabel = document.getElementById("gv2SwapLabel");
    const gv2ResultBadge = document.getElementById("gv2ResultBadge");
    const gv2ResultTitle = document.getElementById("gv2ResultTitle");
    const gv2PriceCompare = document.getElementById("gv2PriceCompare");
    const gv2PriceNow = document.getElementById("gv2PriceNow");
    const gv2SavePill = document.getElementById("gv2SavePill");
    const gv2VisualKit = document.getElementById("gv2VisualKit");
    const gv2WhyChips = document.getElementById("gv2WhyChips");
    const gv2ResultReason = document.getElementById("gv2ResultReason");
    const gv2CtaBtn = document.getElementById("gv2CtaBtn");

    function syncBudgetVisual(val) {
      const min = Number(gv2BudgetSlider?.min || 150);
      const max = Number(gv2BudgetSlider?.max || 2500);
      const clamped = Math.max(min, Math.min(max, Number(val)));
      const pct = ((clamped - min) / (max - min)) * 100;
      if (gv2BudgetSlider) {
        gv2BudgetSlider.value = String(clamped);
        gv2BudgetSlider.style.setProperty("--slider-pct", `${pct.toFixed(1)}%`);
      }
      const activeBand = clamped <= 350 ? "350" : clamped <= 650 ? "600" : clamped < 2000 ? "1999" : "2300";
      gv2TickBtns.forEach((btn) => {
        btn.classList.toggle("is-active", gv2Budget !== null && btn.dataset.budget === activeBand);
      });
      if (gv2BudgetReadout) {
        if (gv2Budget === null) {
          gv2BudgetReadout.textContent = "Drag To Match Price Band";
        } else if (clamped <= 350) {
          gv2BudgetReadout.textContent = `Budget: $${clamped} · Entry Band ($150–$350)`;
        } else if (clamped <= 650) {
          gv2BudgetReadout.textContent = `Budget: $${clamped} · Cardio Set ($350–$650)`;
        } else if (clamped < 2000) {
          gv2BudgetReadout.textContent = `Budget: $${clamped.toLocaleString()} · Mid / P16 Solo ($650–$1,999)`;
        } else {
          gv2BudgetReadout.textContent = `Budget: $${clamped.toLocaleString()} · Pro Home Gym ($2,000+)`;
        }
      }
    }

    function applyBudgetToSetup(budgetVal) {
      gv2Budget = Number(budgetVal);
      if (!gv2Goal) gv2Goal = gv2Budget >= 1500 ? "strength" : "weight-loss";
      if (gv2Budget <= 350) {
        gv2Tier = "starter";
        gv2Cardio = "walkingpad";
      } else if (gv2Budget <= 650) {
        if (gv2Budget < 425) {
          gv2Tier = "starter";
          gv2Cardio = gv2Goal === "recovery" ? "walkingpad" : "bike";
        } else {
          gv2Tier = "balanced";
          gv2Cardio = gv2Budget >= 525 ? "rower" : gv2Goal === "recovery" ? "walkingpad" : "bike";
        }
      } else if (gv2Budget < 2000) {
        if (gv2Budget >= 1500) {
          gv2Tier = "pro";
        } else {
          gv2Tier = "balanced";
          gv2Cardio = "treadmill";
        }
      } else {
        gv2Tier = "pro";
        gv2Cardio = gv2Budget >= 2300 ? "treadmill" : gv2Budget >= 2150 ? "rower" : "bike";
      }
      renderGv2();
    }

    function renderGv2() {
      const hasSelection = Boolean(gv2Goal || gv2Tier || gv2Budget !== null);

      gv2GoalBtns.forEach((b) => {
        const active = b.dataset.gv2Goal === gv2Goal;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      gv2TierBtns.forEach((b) => {
        const active = b.dataset.gv2Tier === gv2Tier;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      gv2SwapBtns.forEach((b) => {
        b.classList.toggle("is-active", b.dataset.cardio === gv2Cardio);
      });
      syncBudgetVisual(gv2Budget !== null ? gv2Budget : 450);

      if (!hasSelection) {
        if (gv2GiftStage) gv2GiftStage.hidden = false;
        if (gv2RevealedContent) gv2RevealedContent.hidden = true;
        if (gv2CardioSwapBlock) gv2CardioSwapBlock.hidden = true;
        return;
      }

      if (gv2GiftStage) gv2GiftStage.hidden = true;
      if (gv2RevealedContent) gv2RevealedContent.hidden = false;
      if (gv2CardioSwapBlock) gv2CardioSwapBlock.hidden = false;

      const activeGoal = gv2Goal || "weight-loss";
      const activeTier = gv2Tier || (activeGoal === "strength" ? "pro" : "balanced");
      const c = cardioSkus[gv2Cardio] || cardioSkus.bike;
      const gLabel = goalLabels[activeGoal] || "Weight Loss";
      const budgetTag = gv2Budget !== null ? ` · Budget $${gv2Budget.toLocaleString()}` : "";

      // Special Price Band: $150–$299 Entry Recovery / Essential
      if (gv2Budget !== null && gv2Budget < 300) {
        if (gv2SwapLabel) gv2SwapLabel.textContent = "Within Entry Budget ($150–$299)";
        if (gv2ResultBadge) gv2ResultBadge.textContent = `${gLabel} · Entry Essential${budgetTag}`;
        if (gv2ResultTitle) gv2ResultTitle.textContent = "MERACH Vibration Plate Essential";
        if (gv2PriceCompare) gv2PriceCompare.hidden = true;
        if (gv2SavePill) gv2SavePill.hidden = true;
        if (gv2PriceNow) gv2PriceNow.textContent = "$149";
        if (gv2VisualKit) {
          gv2VisualKit.className = "gv2-visual-kit";
          gv2VisualKit.innerHTML = `<div class="gv2-kit-card"><img src="./assets/moment-bedroom-3.jpg" alt="MERACH Vibration Plate" /><span class="gv2-kit-label">Best Under $300 · Vibration Plate · $149</span></div>`;
        }
        if (gv2WhyChips) {
          gv2WhyChips.innerHTML = `<span>Best Value Under $300</span><span>10-Min Daily Relief &amp; Circulation</span><span>HSA/FSA Eligible</span>`;
        }
        if (gv2ResultReason) gv2ResultReason.textContent = "Compact, zero-impact daily activation and muscle recovery that fits easily under a $300 budget.";
        if (gv2CtaBtn) gv2CtaBtn.textContent = "Shop Vibration Plate ($149)";
        return;
      }

      // Special Price Band: $1,500–$1,999 P16 Solo Flagship
      if (gv2Budget !== null && gv2Budget >= 1500 && gv2Budget < 2000) {
        if (gv2SwapLabel) gv2SwapLabel.textContent = "Slide Above $2,000 To Add Cardio Bundle (-$300)";
        if (gv2ResultBadge) gv2ResultBadge.textContent = `${gLabel} · Flagship Strength Solo${budgetTag}`;
        if (gv2ResultTitle) gv2ResultTitle.textContent = "MERACH P16 Strength System";
        if (gv2PriceCompare) gv2PriceCompare.hidden = true;
        if (gv2SavePill) {
          gv2SavePill.hidden = false;
          gv2SavePill.textContent = "0% APR Available";
        }
        if (gv2PriceNow) gv2PriceNow.textContent = "$1,999";
        if (gv2VisualKit) {
          gv2VisualKit.className = "gv2-visual-kit";
          gv2VisualKit.innerHTML = `<div class="gv2-kit-card"><img src="./assets/moment-garage-3.jpg" alt="MERACH P16 Strength System" /><span class="gv2-kit-label">Flagship Strength · MERACH P16 · $1,999</span></div>`;
        }
        if (gv2WhyChips) {
          gv2WhyChips.innerHTML = `<span>1,200 LB 11-Gauge Steel</span><span>Dual 180° Cable Towers</span><span>0% APR Financing + 2-Year Warranty</span>`;
        }
        if (gv2ResultReason) gv2ResultReason.textContent = "Your budget unlocks the flagship MERACH P16 All-In-One Smith Rack — slide to $2,000+ to bundle cardio and save $300.";
        if (gv2CtaBtn) gv2CtaBtn.textContent = "Shop MERACH P16 ($1,999)";
        return;
      }

      if (activeTier === "starter") {
        if (gv2SwapLabel) gv2SwapLabel.textContent = "Customize Your Single Machine";
        if (gv2ResultBadge) gv2ResultBadge.textContent = `${gLabel} · Starter Single${budgetTag}`;
        if (gv2ResultTitle) gv2ResultTitle.textContent = activeGoal === "recovery" && gv2Cardio === "walkingpad" ? "UltraWalk W60 Plus" : c.name;
        if (gv2PriceCompare) gv2PriceCompare.hidden = true;
        if (gv2SavePill) gv2SavePill.hidden = true;
        if (gv2PriceNow) gv2PriceNow.textContent = `$${c.price}`;
        if (gv2VisualKit) {
          gv2VisualKit.className = "gv2-visual-kit";
          gv2VisualKit.innerHTML = `<div class="gv2-kit-card"><img src="${c.img}" alt="${c.name}" /><span class="gv2-kit-label">${c.name} · $${c.price}</span></div>`;
        }
        if (gv2WhyChips) {
          gv2WhyChips.innerHTML = `<span>Free MERACH App Courses</span><span>30-Day Home Trial</span><span>${activeGoal === "recovery" ? "HSA/FSA ~30% Pre-Tax Savings" : "2-Year Warranty"}</span>`;
        }
        if (gv2ResultReason) gv2ResultReason.textContent = c.reason;
        if (gv2CtaBtn) gv2CtaBtn.textContent = `Shop ${c.name.split(" ")[0]}`;
      } else if (activeTier === "balanced") {
        const compareTotal = c.price + 149;
        const bundlePrice = compareTotal - 120;
        if (gv2SwapLabel) gv2SwapLabel.textContent = "Swap Cardio In Your Bundle";
        if (gv2ResultBadge) gv2ResultBadge.textContent = `${gLabel} · Balanced Cardio + Recovery Bundle${budgetTag}`;
        if (gv2ResultTitle) gv2ResultTitle.textContent = `${c.name} + Vibration Plate`;
        if (gv2PriceCompare) {
          gv2PriceCompare.hidden = false;
          gv2PriceCompare.textContent = `$${compareTotal}`;
        }
        if (gv2SavePill) {
          gv2SavePill.hidden = false;
          gv2SavePill.textContent = "Save $120";
        }
        if (gv2PriceNow) gv2PriceNow.textContent = `$${bundlePrice}`;
        if (gv2VisualKit) {
          gv2VisualKit.className = "gv2-visual-kit is-pair";
          gv2VisualKit.innerHTML = `
            <div class="gv2-kit-card"><img src="${c.img}" alt="${c.name}" /><span class="gv2-kit-label">Cardio · ${c.name}</span></div>
            <div class="gv2-kit-card"><img src="./assets/moment-bedroom-3.jpg" alt="MERACH Vibration Plate" /><span class="gv2-kit-label">Recovery · Vibration Plate</span></div>`;
        }
        if (gv2WhyChips) {
          gv2WhyChips.innerHTML = `<span>Bundle Instant $120 Off</span><span>1 Free App Tracks Burn + Recovery</span><span>Single Unified Warranty</span>`;
        }
        if (gv2ResultReason) gv2ResultReason.textContent = `Pair daily ${c.name} cardio with 10-minute Vibration Plate recovery — save $120 vs buying separately.`;
        if (gv2CtaBtn) gv2CtaBtn.textContent = "Shop Bundle & Save $120";
      } else {
        // Pro Home Gym: Default locked MERACH P16 ($1,999) + selected Cardio, Save $300
        const compareTotal = 1999 + c.price;
        const bundlePrice = compareTotal - 300;
        if (gv2SwapLabel) gv2SwapLabel.textContent = "P16 Locked · Pick Your Core Cardio Partner";
        if (gv2ResultBadge) gv2ResultBadge.textContent = `${gLabel} · Pro Complete Home Gym${budgetTag}`;
        if (gv2ResultTitle) gv2ResultTitle.textContent = `MERACH P16 + ${c.name}`;
        if (gv2PriceCompare) {
          gv2PriceCompare.hidden = false;
          gv2PriceCompare.textContent = `$${compareTotal.toLocaleString()}`;
        }
        if (gv2SavePill) {
          gv2SavePill.hidden = false;
          gv2SavePill.textContent = "Save $300";
        }
        if (gv2PriceNow) gv2PriceNow.textContent = `$${bundlePrice.toLocaleString()}`;
        if (gv2VisualKit) {
          gv2VisualKit.className = "gv2-visual-kit is-pair";
          gv2VisualKit.innerHTML = `
            <div class="gv2-kit-card"><img src="./assets/moment-garage-3.jpg" alt="MERACH P16 Strength System" /><span class="gv2-kit-label">Strength Locked · MERACH P16</span></div>
            <div class="gv2-kit-card"><img src="${c.img}" alt="${c.name}" /><span class="gv2-kit-label">Cardio · ${c.name}</span></div>`;
        }
        if (gv2WhyChips) {
          gv2WhyChips.innerHTML = `<span>Complete Aerobic + Strength Ecosystem</span><span>Save $300 vs Separate Brands</span><span>1 Free App + 2-Year Warranty</span>`;
        }
        if (gv2ResultReason) gv2ResultReason.textContent = `Unlike strength-only brands, MERACH pairs the 1,200 LB P16 Smith Rack with proven home cardio in one cohesive studio — saving $300.`;
        if (gv2CtaBtn) gv2CtaBtn.textContent = "Shop Full Home Gym (-$300)";
      }
    }

    if (gv2BudgetSlider) {
      gv2BudgetSlider.addEventListener("input", (e) => applyBudgetToSetup(e.target.value));
    }
    gv2TickBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyBudgetToSetup(btn.dataset.budget || 450));
    });

    gv2GoalBtns.forEach((b) => {
      b.addEventListener("click", () => {
        gv2Goal = b.dataset.gv2Goal || "weight-loss";
        gv2Cardio = goalDefaultCardio[gv2Goal] || "bike";
        if (!gv2Tier) {
          gv2Tier = gv2Goal === "strength" ? "pro" : "balanced";
          gv2Budget = gv2Tier === "pro" ? 2200 : 500;
        } else if (gv2Goal === "strength") {
          gv2Tier = "pro";
          gv2Budget = 2200;
        }
        renderGv2();
      });
    });
    gv2TierBtns.forEach((b) => {
      b.addEventListener("click", () => {
        gv2Tier = b.dataset.gv2Tier || "starter";
        if (!gv2Goal) {
          gv2Goal = gv2Tier === "pro" ? "strength" : "weight-loss";
          gv2Cardio = goalDefaultCardio[gv2Goal] || "bike";
        }
        gv2Budget = gv2Tier === "starter" ? 350 : gv2Tier === "balanced" ? 550 : 2200;
        renderGv2();
      });
    });
    gv2SwapBtns.forEach((b) => {
      b.addEventListener("click", () => {
        gv2Cardio = b.dataset.cardio || "bike";
        if (gv2Tier === "pro") gv2Budget = Math.max(2100, 1999 + (cardioSkus[gv2Cardio]?.price || 399) - 300);
        else if (gv2Tier === "balanced") gv2Budget = (cardioSkus[gv2Cardio]?.price || 399) + 29;
        else gv2Budget = cardioSkus[gv2Cardio]?.price || 399;
        renderGv2();
      });
    });
    if (gv2ResetGiftBtn) {
      gv2ResetGiftBtn.addEventListener("click", () => {
        gv2Goal = null;
        gv2Tier = null;
        gv2Budget = null;
        renderGv2();
      });
    }
    renderGv2();

    // ---- Goals Variant 3: 3-Tier Home Gym Setup Selector (FED Fitness Reference Layout) ----
    const gv3Setups = {
      starter: {
        kicker: "CORNER GYM",
        title: "Corner Gym Bundle — Starter Setup",
        desc: "A compact, quiet daily setup engineered for apartments and bedroom corners with zero floor clutter.",
        space: "Home Corner (4×4 ft)",
        focus: "Daily Cardio & Relief",
        includes: "2 Products + App",
        variants: [
          {
            label: "S26 Aura Exercise Bike + Floor Mat",
            price: 399,
            compare: 498,
            img: "./assets/moment-bedroom-2.jpg",
            items: "S26 Aura Exercise Bike ($399) + MERACH Anti-Vibration Mat ($99) + Free MERACH App Courses",
          },
          {
            label: "UltraWalk W60 Plus + Vibration Plate",
            price: 418,
            compare: 498,
            img: "./assets/moment-bedroom-1.jpg",
            items: "UltraWalk W60 Plus Walking Pad ($349) + MERACH Vibration Plate ($149) + Free MERACH App",
          },
          {
            label: "NovaRow 950 Water Rower + Floor Mat",
            price: 469,
            compare: 549,
            img: "./assets/cat-lifestyle-rowers.jpg",
            items: "NovaRow 950 Solid-Wood Water Rower ($499) + Floor Mat ($50) + Free MERACH App",
          },
        ],
      },
      essential: {
        kicker: "SMALL SPACE",
        title: "Small-Space Gym Bundle — Essential Setup",
        desc: "Pair high-burn daily cardio with post-workout muscle recovery in one cohesive living-room setup.",
        space: "Living Room (6×6 ft)",
        focus: "Cardio + Recovery",
        includes: "3 Products + App",
        variants: [
          {
            label: "S26 Aura Bike + Vibration Plate + Smart Mat",
            price: 648,
            compare: 848,
            img: "./assets/cat-lifestyle-bikes.jpg",
            items: "S26 Aura Bike + MERACH Vibration Plate + Recovery Resistance Kit + Smart Floor Mat + Free App",
          },
          {
            label: "NovaRow 950 Rower + Vibration Plate + Smart Mat",
            price: 728,
            compare: 948,
            img: "./assets/moment-garage-1.jpg",
            items: "NovaRow 950 Water Rower + MERACH Vibration Plate + Smart Floor Mat + Free MERACH App",
          },
          {
            label: "MERACH T12 Treadmill + Vibration Plate + Smart Mat",
            price: 798,
            compare: 1048,
            img: "./assets/cat-lifestyle-treadmills.jpg",
            items: "MERACH T12 Auto-Incline Treadmill + Vibration Plate + Smart Floor Mat + Free MERACH App",
          },
        ],
      },
      complete: {
        kicker: "GARAGE GYM",
        title: "Garage Gym Bundle — Complete Setup",
        desc: "The ultimate MERACH home studio combining commercial 1,200 LB P16 strength and smart cardio in one unified system.",
        space: "Garage / Studio",
        focus: "Strength + Cardio Pro",
        includes: "4 Products + App",
        variants: [
          {
            label: "P16 Smith Rack + S26 Aura Bike + Bench + Mat",
            price: 2098,
            compare: 2598,
            img: "./assets/system-banner-pc.png",
            items: "MERACH P16 Smith Rack ($1,999) + S26 Aura Bike ($399) + Adjustable Bench ($140) + Gym Mat ($60)",
          },
          {
            label: "P16 Smith Rack + NovaRow 950 + Bench + Mat",
            price: 2198,
            compare: 2698,
            img: "./assets/moment-garage-3.jpg",
            items: "MERACH P16 Smith Rack ($1,999) + NovaRow 950 Water Rower ($499) + Adjustable Bench + Gym Mat",
          },
          {
            label: "P16 Smith Rack + T12 Treadmill + Bench + Mat",
            price: 2298,
            compare: 2798,
            img: "./assets/moment-garage-2.jpg",
            items: "MERACH P16 Smith Rack ($1,999) + T12 Auto-Incline Treadmill ($599) + Adjustable Bench + Gym Mat",
          },
        ],
      },
    };

    const gv3TierBtns = Array.from(goalsSection.querySelectorAll("[data-gv3-tier]"));
    const gv3HeroImg = document.getElementById("gv3HeroImg");
    const gv3HeroImgMob = document.getElementById("gv3HeroImgMob");
    const gv3DiscountNum = document.getElementById("gv3DiscountNum");
    const gv3DiscountNumMob = document.getElementById("gv3DiscountNumMob");
    const gv3MediaTitle = document.getElementById("gv3MediaTitle");
    const gv3MediaDesc = document.getElementById("gv3MediaDesc");
    const gv3DetailKicker = document.getElementById("gv3DetailKicker");
    const gv3DetailTitle = document.getElementById("gv3DetailTitle");
    const gv3DetailDesc = document.getElementById("gv3DetailDesc");
    const gv3SpecSpace = document.getElementById("gv3SpecSpace");
    const gv3SpecFocus = document.getElementById("gv3SpecFocus");
    const gv3SpecIncludes = document.getElementById("gv3SpecIncludes");
    const gv3ConfigSelect = document.getElementById("gv3ConfigSelect");
    const gv3PriceNow = document.getElementById("gv3PriceNow");
    const gv3PriceCompare = document.getElementById("gv3PriceCompare");
    const gv3SaveTag = document.getElementById("gv3SaveTag");
    const gv3LearnMoreBtn = document.getElementById("gv3LearnMoreBtn");
    const gv3AddToCartBtn = document.getElementById("gv3AddToCartBtn");
    const gv3TabPriceMap = {
      starter: document.getElementById("gv3TabPriceStarter"),
      essential: document.getElementById("gv3TabPriceEssential"),
      complete: document.getElementById("gv3TabPriceComplete"),
    };

    let gv3ActiveTier = "complete";
    const gv3SelectedIdx = { starter: 0, essential: 0, complete: 0 };

    function renderGv3(rebuildSelect = true) {
      const setup = gv3Setups[gv3ActiveTier] || gv3Setups.complete;
      const vIdx = gv3SelectedIdx[gv3ActiveTier] || 0;
      const variant = setup.variants[vIdx] || setup.variants[0];
      const savings = variant.compare - variant.price;
      const discountPct = Math.round((savings / variant.compare) * 100);

      gv3TierBtns.forEach((btn) => {
        const active = btn.dataset.gv3Tier === gv3ActiveTier;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      if (gv3TabPriceMap[gv3ActiveTier]) {
        gv3TabPriceMap[gv3ActiveTier].textContent = `$${variant.price.toLocaleString()}`;
      }
      if (gv3HeroImg) {
        gv3HeroImg.src = variant.img;
        gv3HeroImg.alt = `${setup.title} — ${variant.label}`;
      }
      if (gv3HeroImgMob) {
        gv3HeroImgMob.src = variant.img;
      }
      if (gv3DiscountNum) gv3DiscountNum.textContent = String(discountPct);
      if (gv3DiscountNumMob) gv3DiscountNumMob.textContent = String(discountPct);
      if (gv3MediaTitle) gv3MediaTitle.textContent = setup.title;
      if (gv3MediaDesc) gv3MediaDesc.textContent = setup.desc;
      if (gv3DetailKicker) gv3DetailKicker.textContent = setup.kicker;
      if (gv3DetailTitle) gv3DetailTitle.textContent = setup.title;
      if (gv3DetailDesc) gv3DetailDesc.textContent = setup.desc;
      if (gv3SpecSpace) gv3SpecSpace.textContent = setup.space;
      if (gv3SpecFocus) gv3SpecFocus.textContent = setup.focus;
      if (gv3SpecIncludes) gv3SpecIncludes.textContent = setup.includes;

      if (gv3ConfigSelect && rebuildSelect) {
        gv3ConfigSelect.innerHTML = setup.variants
          .map((v, idx) => `<option value="${idx}"${idx === vIdx ? " selected" : ""}>${v.label}</option>`)
          .join("");
      }

      if (gv3PriceNow) gv3PriceNow.textContent = `$${variant.price.toLocaleString()}`;
      if (gv3PriceCompare) gv3PriceCompare.textContent = `$${variant.compare.toLocaleString()}`;
      if (gv3SaveTag) gv3SaveTag.textContent = `Save $${savings.toLocaleString()}`;
    }

    gv3TierBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        gv3ActiveTier = btn.dataset.gv3Tier || "complete";
        renderGv3(true);
      });
    });

    if (gv3ConfigSelect) {
      gv3ConfigSelect.addEventListener("change", (e) => {
        gv3SelectedIdx[gv3ActiveTier] = Number(e.target.value) || 0;
        renderGv3(false);
      });
    }

    if (gv3LearnMoreBtn) {
      gv3LearnMoreBtn.addEventListener("click", () => {
        const setup = gv3Setups[gv3ActiveTier];
        const variant = setup.variants[gv3SelectedIdx[gv3ActiveTier] || 0];
        if (infoModalTitle) infoModalTitle.textContent = setup.title;
        if (infoModalBody) {
          infoModalBody.textContent = `Included Kit: ${variant.items}. Bundle Price: $${variant.price.toLocaleString()} (Compare at $${variant.compare.toLocaleString()} — Save $${(variant.compare - variant.price).toLocaleString()}). Backed by Free MERACH App, HSA/FSA eligibility, and Unified 2-Year Warranty.`;
        }
        openModal(infoModal);
      });
    }

    if (gv3AddToCartBtn) {
      gv3AddToCartBtn.addEventListener("click", () => {
        const setup = gv3Setups[gv3ActiveTier];
        const variant = setup.variants[gv3SelectedIdx[gv3ActiveTier] || 0];
        const priceStr = `$${variant.price.toLocaleString()}`;
        cartItems.push({ title: `${setup.title} (${variant.label})`, price: priceStr });
        syncCartBadge();
        showToast(`Added ${setup.title} (${priceStr}) to cart`);
      });
    }

    renderGv3(true);
  }

  /* ------------------------------------------------------------------------
     11. Group Discount Carousel & Modal Details
     ------------------------------------------------------------------------ */
  setupHorizontalCarousel("gdViewport", "gdPrevBtn", "gdNextBtn", "gdProgress", ".gd-card");

  const gdTrack = document.getElementById("gdTrack");
  const gdLearnMoreBtn = document.getElementById("gdLearnMoreBtn");

  if (gdTrack) {
    gdTrack.querySelectorAll(".gd-card").forEach((card) => {
      card.addEventListener("click", () => {
        const group = card.dataset.gdGroup || "Group Discount";
        const sub = card.dataset.gdSub || "";
        if (infoModalTitle) infoModalTitle.textContent = `${group} — Exclusive Discount`;
        if (infoModalBody) {
          infoModalBody.textContent = `Eligible members (${sub}) save up to 15% on MERACH cardio, recovery, and P16 home strength equipment. Complete 1-minute instant online verification at checkout to apply your personal code.`;
        }
        openModal(infoModal);
      });
    });
  }

  if (gdLearnMoreBtn) {
    gdLearnMoreBtn.addEventListener("click", () => {
      if (infoModalTitle) infoModalTitle.textContent = "MERACH Group Discount Program";
      if (infoModalBody) {
        infoModalBody.textContent =
          "First Responders, Military & Veterans, Students, Healthcare Workers, Teachers, Government Employees, and Seniors (60+) qualify for exclusive verified savings up to 15% off across MERACH home fitness systems.";
      }
      openModal(infoModal);
    });
  }
})();
