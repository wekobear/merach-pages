"use strict";

// Capture live V3 components as flat, non-interactive DOM. No iframe, duplicate
// product catalogue or server-side actions are needed to import the sheet.
(() => {
  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = "./v3-states.css?v=feature-sheet";
  document.head.append(style);

  const sheet = document.createElement("main");
  sheet.className = "state-sheet";
  sheet.lang = "zh-CN";
  sheet.innerHTML = `
    <header class="sheet-header">
      <div>
        <p>MERACH <span>/</span> HOMEPAGE V3</p>
        <h1>首页交互状态</h1>
        <p class="sheet-format"></p>
      </div>
      <nav><a href="./v3.html">查看首页</a><a target="_top" href="./mobile-preview.html?v=3&view=states">手机预览</a>
        <button type="button">隐藏导航</button></nav>
    </header>`;
  sheet.querySelector("nav button").onclick = () => { sheet.querySelector("nav").hidden = true; };
  if (window.self !== window.top) sheet.querySelector("nav").remove();
  const copy = selector => document.querySelector(selector).cloneNode(true);
  let count = 0;
  function section(title, layout) {
    const section = document.createElement("section");
    section.innerHTML = `<h2 class="sheet-title"><span>${String(++count).padStart(2, "0")}</span>${title}</h2>`;
    const grid = document.createElement("div");
    grid.className = "sheet-grid " + layout;
    section.append(grid);
    sheet.append(section);
    return (label, ...components) => {
      const sample = document.createElement("figure");
      const caption = document.createElement("figcaption");
      caption.textContent = label;
      const stage = document.createElement("div");
      stage.className = "sheet-stage";
      stage.inert = true;
      stage.lang = "en";
      stage.append(...components);
      sample.append(caption, stage);
      grid.append(sample);
    };
  }

  const controls = section("按钮、分类卡与分段选择", "sheet-controls");
  for (const [state, label] of [["default", "默认"], ["hover", "悬停"], ["focus", "键盘焦点"], ["active", "按下 / 选中"], ["disabled", "禁用"]]) {
    const actions = copy(".bundle-actions");
    actions.querySelector(".bundle-total").remove();
    const card = copy(".v3-item");
    const tabs = copy(".category-heading .v3-switch");
    const target = tabs.lastElementChild;
    if (state === "active") press([...tabs.children], 1);
    for (const control of [...actions.children, card, target]) {
      control.dataset.preview = state;
      control.disabled = state === "disabled";
    }
    controls(label, actions, card, tabs);
  }

  const heroFrames = section("首屏轮播", "sheet-scenes");
  hero.querySelectorAll(".v3-dots button").forEach((button, index) => {
    button.click();
    heroFrames("0" + (index + 1) + " · " + hero.querySelector("h1").textContent, copy(".v3-hero"));
  });

  const categorySamples = section("产品分类 · 五类内容", "sheet-categories");
  categoryButtons.forEach(button => {
    button.click();
    categorySamples(button.textContent, copy(".category-heading .v3-switch"), copy(".v3-items"));
  });

  const scenes = section(phoneView.matches ? "One System · 热点与底部弹窗" : "One System · 展开与收起", "sheet-scenes");
  scenes("默认 · 热点标签", copy(".fitness-scene"));
  features.forEach(([, title], index) => {
    if (phoneView.matches) {
      openFeaturePanel(index);
      const scene = copy(".fitness-scene");
      scene.append(dialogSample());
      scenes(title, scene);
    } else {
      selectFeature(index);
      scenes(title, copy(".fitness-scene"));
    }
  });

  const options = section("Corner Gym · 档位与套餐单选", "sheet-options");
  tiers.forEach((tier, index) => {
    tier.click();
    bundleInputs[index].click();
    const sample = copy(".bundle-config");
    sample.querySelectorAll(".bundle-options input").forEach(input => { input.name = "bundle-sample-" + index; });
    options(optionName(index), sample);
  });

  const rooms = section("运动空间 · 分段切换", "sheet-rooms");
  document.querySelectorAll(".v3-spaces .v3-switch button").forEach(button => {
    button.click();
    const sample = document.createElement("div");
    sample.className = "v3-spaces";
    sample.append(copy(".v3-spaces .v3-switch"), copy(".space-story"));
    rooms(button.textContent, sample);
  });

  const panels = section("套餐、详情与购物袋", "sheet-panels");
  function dialogSample() {
    const dialog = panel.cloneNode(true);
    dialog.removeAttribute("open");
    return dialog;
  }
  if (phoneView.matches) {
    openBundlePicker();
    panels("套餐单选 · 底部弹窗", dialogSample());
  }
  tiers[1].click();
  actions.bundle();
  panels("Learn More · 套装详情", dialogSample());
  showBag();
  panels("购物袋 · 已选商品", dialogSample());
  showBag([]);
  panels("购物袋 · 已清空", dialogSample());

  const sources = section("评价来源", "sheet-sources");
  document.querySelectorAll(".v3l-reviews .v3-switch button").forEach(button => {
    button.click();
    const visible = reviews.filter(review => review.getClientRects().length);
    sources(button.textContent, copy(".v3l-reviews .v3-switch"), visible[0].cloneNode(true));
  });
  document.querySelector(".v3l-reviews .v3-switch button").click();
  const stories = section("评价与商品详情", "sheet-panels sheet-stories");
  showReview(reviews[0]);
  stories("评价预览 · 可前后切换", dialogSample());
  reviews[0].querySelector(".v3l-product").click();
  stories("Learn More · 商品详情", dialogSample());

  const forms = section("邮件订阅", "sheet-forms");
  for (const [state, label, value] of [["idle", "默认", ""], ["error", "邮箱格式错误", "user@"], ["success", "订阅成功 · 本地预览", "user@example.com"]]) {
    email.value = value;
    setFeedback(state);
    const news = copy(".vf-news");
    news.querySelector(".vf-social").remove();
    forms(label, news);
  }

  sheet.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
  sheet.querySelectorAll("[aria-controls], [aria-labelledby], [aria-describedby]").forEach(node => {
    for (const attribute of ["aria-controls", "aria-labelledby", "aria-describedby"]) node.removeAttribute(attribute);
  });
  sheet.querySelectorAll("img").forEach(img => { img.loading = "eager"; });
  document.body.replaceChildren(sheet);
  document.title = "MERACH · 首页交互状态";
  document.documentElement.lang = "zh-CN";

  // Keep photo callouts and crops in the original viewport coordinate system.
  function fitScenes() {
    const width = document.documentElement.clientWidth;
    sheet.querySelector(".sheet-format").textContent = (phoneView.matches ? "Mobile" : "Desktop") + "  /  " + width + " px";
    sheet.querySelectorAll(".sheet-scenes .sheet-stage").forEach(stage => {
      const frame = stage.firstElementChild;
      frame.style.width = width + "px";
      frame.style.zoom = stage.clientWidth / width;
    });
  }
  new ResizeObserver(fitScenes).observe(sheet);
  phoneView.addEventListener("change", () => location.reload());
  fitScenes();
})();
