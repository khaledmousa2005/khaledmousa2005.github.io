/* store.js — عرض المنتجات + البحث + الفلاتر (بيشتغل على #catalog في الرئيسية وصفحة المنتجات) */
(() => {
  "use strict";
  const root = document.getElementById("catalog"); if (!root || typeof PRODUCTS === "undefined") return;
  const { num, esc, imgSrc, priceInfo } = window.EK;
  const TYPES = { laptop: "لابتوب", tablet: "تابلت", desktop: "كمبيوتر مكتبي", accessory: "إكسسوارات وقطع غيار" };
  const $ = id => document.getElementById(id);
  const uniq = a => Array.from(new Set(a.filter(v => v !== undefined && v !== null && v !== ""))).sort((x, y) => x > y ? 1 : -1);

  function fillSelect(sel, values, label) {
    sel.innerHTML = '<option value="">' + label + "</option>" + values.map(v => '<option value="' + esc(v.value) + '">' + esc(v.text) + "</option>").join("");
  }
  const st = { q: "", type: "", brand: "", cond: "", ram: "", stype: "", gen: "", min: "", max: "", sort: "def", offers: false };

  function build() {
    fillSelect($("fType"), uniq(PRODUCTS.map(p => p.type)).map(t => ({ value: t, text: TYPES[t] || t })), "كل الأنواع");
    fillSelect($("fBrand"), uniq(PRODUCTS.map(p => p.brand)).map(b => ({ value: b, text: b })), "كل الماركات");
    fillSelect($("fCond"), uniq(PRODUCTS.map(p => p.condition)).map(b => ({ value: b, text: b })), "جديد ومستعمل");
    fillSelect($("fRam"), uniq(PRODUCTS.map(p => p.ram)).sort((a, b) => a - b).map(r => ({ value: r, text: r + " جيجا" })), "أي رام");
    fillSelect($("fStype"), uniq(PRODUCTS.map(p => p.storageType)).map(b => ({ value: b, text: b })), "أي تخزين");
    fillSelect($("fGen"), uniq(PRODUCTS.map(p => p.gen)).sort((a, b) => a - b).map(g => ({ value: g, text: "الجيل " + g })), "أي جيل");
    const prices = PRODUCTS.map(p => priceInfo(p).price).filter(Boolean);
    $("fMin").placeholder = "من " + Math.min(...prices); $("fMax").placeholder = "إلى " + Math.max(...prices);
  }
  function hay(p) { return [p.name, p.brand, p.cpu, p.ram && p.ram + "GB", p.storage, p.storageType, p.gen && "gen" + p.gen + " جيل " + p.gen, p.condition, TYPES[p.type], p.type, (p.notes || []).join(" ")].join(" ").toLowerCase(); }
  function match(p) {
    const pi = priceInfo(p);
    if (st.q) { const words = st.q.toLowerCase().split(/\s+/).filter(Boolean); const h = hay(p); if (!words.every(w => h.includes(w))) return false; }
    if (st.type && p.type !== st.type) return false;
    if (st.brand && p.brand !== st.brand) return false;
    if (st.cond && p.condition !== st.cond) return false;
    if (st.ram && String(p.ram) !== st.ram) return false;
    if (st.stype && p.storageType !== st.stype) return false;
    if (st.gen && String(p.gen) !== st.gen) return false;
    if (st.offers && !(pi.old && !pi.ask)) return false;
    if (st.min || st.max) { if (pi.ask) return false; if (st.min && pi.price < +st.min) return false; if (st.max && pi.price > +st.max) return false; }
    return true;
  }
  function card(p) {
    const pi = priceInfo(p);
    const specs = [];
    if (p.cpu || p.gen) specs.push((p.cpu || "") + (p.gen ? " - الجيل " + p.gen : ""));
    if (p.ram) specs.push("الرام: " + p.ram + " جيجا");
    if (p.storage) specs.push("التخزين: " + p.storage + (p.storageType ? " " + p.storageType : ""));
    if (p.screen) specs.push("الشاشة: " + p.screen);
    (p.notes || []).forEach(n => specs.push(n));
    const badges = (p.condition === "جديد" ? '<span class="badge badge-new">جديد</span>' : "") + (pi.badge ? '<span class="badge badge-offer">' + esc(pi.badge) + "</span>" : "") + (p.needsConfirm ? '<span class="badge badge-ask">متاح عند الطلب</span>' : "");
    const price = pi.ask ? '<span class="price price-ask">السعر عند التواصل</span>' : '<span class="price">' + (pi.old ? "<del>" + num(pi.old) + "</del> " : "") + num(pi.price) + " جنيه</span>";
    const img = '<img src="' + esc(imgSrc(p)) + '" alt="' + esc(p.name) + '" loading="lazy" width="300" height="180" onerror="this.onerror=null;this.src=\'placeholder-' + esc(p.type) + '.svg\'">';
    return '<article class="product-card visible" data-id="' + esc(p.id) + '"><div class="badges">' + badges + "</div>" +
      (p.page ? '<a href="' + esc(p.page) + '">' + img + "</a>" : img) +
      "<h3>" + esc(p.name) + "</h3>" + (specs.length ? '<ul class="specs">' + specs.map(s => "<li>" + esc(s) + "</li>").join("") + "</ul>" : "") +
      '<div class="card-price">' + price + "</div>" + (pi.market && typeof PRICE_NOTE !== "undefined" ? '<p class="price-note">' + esc(PRICE_NOTE) + "</p>" : "") +
      '<div class="card-actions">' + (pi.ask ? "" : '<button class="btn btn-primary" data-add="' + esc(p.id) + '"><i class="fa-solid fa-cart-plus"></i> أضف للسلة</button>') +
      '<button class="wh-btn" data-wa="' + esc(p.id) + '"><i class="fa-brands fa-whatsapp"></i> ' + (pi.ask ? "اسأل عن السعر" : "اطلب واتساب") + "</button>" +
      (p.page ? '<a href="' + esc(p.page) + '" class="btn1">تفاصيل أكتر</a>' : "") + "</div></article>";
  }
  function render() {
    let list = PRODUCTS.filter(match);
    const key = p => { const pi = priceInfo(p); return pi.ask ? Infinity : pi.price; };
    if (st.sort === "asc") list.sort((a, b) => key(a) - key(b));
    else if (st.sort === "desc") list.sort((a, b) => (key(b) === Infinity ? -1 : key(b)) - (key(a) === Infinity ? -1 : key(a)));
    $("resultCount").textContent = list.length + " منتج من " + PRODUCTS.length;
    bundles();
    $("productGrid").innerHTML = list.length ? list.map(card).join("") : '<div class="no-results">مفيش منتجات مطابقة. جرّب تغيّر الفلاتر أو <button type="button" id="noResReset" class="link-btn">امسح الفلاتر</button> أو اسأل على واتساب.</div>';
    const r = $("noResReset"); if (r) r.onclick = reset;
    $$chips();
  }
  function bundles() {
    const live = (typeof BUNDLES !== "undefined" ? BUNDLES : []).filter(b => window.EK.offerLive(b) && b.bundlePrice);
    let box = $("bundleBox"); if (!box) { box = document.createElement("div"); box.id = "bundleBox"; $("productGrid").before(box); }
    box.innerHTML = live.map(b => '<div class="bundle"><span class="badge badge-offer">باقة - عرض لفترة محدودة</span><b>' + esc(b.title) + "</b><span class=\"price\">" + num(b.bundlePrice) + ' جنيه</span><button class="btn btn-primary" data-add="bundle:' + esc(b.id) + '">أضف للسلة</button></div>').join("");
  }
  function $$chips() {
    document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", !!((c.dataset.chip === "all" && !st.cond && !st.offers && !st.type) || (c.dataset.chip === "new" && st.cond === "جديد") || (c.dataset.chip === "offers" && st.offers) || (c.dataset.type && st.type === c.dataset.type))));
  }
  function reset() {
    Object.assign(st, { q: "", type: "", brand: "", cond: "", ram: "", stype: "", gen: "", min: "", max: "", sort: "def", offers: false });
    sync(); render();
  }
  function sync() {
    $("fSearch").value = st.q; $("fType").value = st.type; $("fBrand").value = st.brand; $("fCond").value = st.cond; $("fRam").value = st.ram;
    $("fStype").value = st.stype; $("fGen").value = st.gen; $("fMin").value = st.min; $("fMax").value = st.max; $("fSort").value = st.sort;
  }
  function bind() {
    const map = { fSearch: "q", fType: "type", fBrand: "brand", fCond: "cond", fRam: "ram", fStype: "stype", fGen: "gen", fMin: "min", fMax: "max", fSort: "sort" };
    Object.keys(map).forEach(id => { $(id).addEventListener(id === "fSearch" || id === "fMin" || id === "fMax" ? "input" : "change", e => { st[map[id]] = e.target.value.trim(); render(); }); });
    $("fReset").addEventListener("click", reset);
    $("filterToggle").addEventListener("click", () => { const b = $("filterBox"); b.classList.toggle("open"); $("filterToggle").setAttribute("aria-expanded", b.classList.contains("open")); });
    document.querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => {
      const k = c.dataset.chip;
      st.cond = ""; st.offers = false; st.type = "";
      if (k === "new") st.cond = "جديد"; else if (k === "offers") st.offers = true; else if (c.dataset.type) st.type = c.dataset.type;
      sync(); render();
    }));
    const u = new URLSearchParams(location.search); if (u.get("q")) { st.q = u.get("q"); } if (u.get("type") && TYPES[u.get("type")]) { st.type = u.get("type"); }
  }
  /* قسم التخفيضات: منتجات حقيقية عندها oldPrice من products-data.js بس (مفيش عروض مختلقة) */
  function dealCard(p) {
    const pi = priceInfo(p);
    const save = pi.old ? Math.max(0, Math.round((1 - pi.price / pi.old) * 100)) : 0;
    const img = '<img src="' + esc(imgSrc(p)) + '" alt="' + esc(p.name) + '" loading="lazy" onerror="this.onerror=null;this.src=\'placeholder-' + esc(p.type) + '.svg\'">';
    return '<article class="deal-card visible">' + (p.page ? '<a href="' + esc(p.page) + '">' + img + "</a>" : img) +
      '<div class="deal-body"><h3>' + esc(p.name) + "</h3>" +
      '<span class="price">' + (pi.old ? "<del>" + num(pi.old) + "</del> " : "") + num(pi.price) + " جنيه</span>" +
      (save ? '<span class="deal-save">وفّر حوالي ' + save + "%</span>" : "") +
      (pi.badge ? '<span class="badge badge-offer">' + esc(pi.badge) + "</span>" : "") +
      '<div class="deal-actions"><button class="btn btn-primary" data-add="' + esc(p.id) + '"><i class="fa-solid fa-cart-plus"></i> أضف</button><button class="wh-btn" data-wa="' + esc(p.id) + '" aria-label="اطلب واتساب"><i class="fa-brands fa-whatsapp"></i></button></div></div></article>';
  }
  function deals() {
    const sec = document.getElementById("dealsSection"); if (!sec) return;
    const box = document.getElementById("dealsRow");
    const list = PRODUCTS.filter(p => { const pi = priceInfo(p); return !pi.ask && pi.old; });
    if (!list.length) { sec.hidden = true; return; }
    sec.hidden = false;
    box.innerHTML = list.map(dealCard).join("");
  }
  /* مقترح لك: اختيار من الكتالوج نفسه — الأعلى توفيرًا مع تنويع الأنواع، بدون تقييمات أو عدادات وهمية */
  function reco() {
    const sec = document.getElementById("recoSection"); if (!sec) return;
    const box = document.getElementById("recoGrid");
    const priced = PRODUCTS.filter(p => !priceInfo(p).ask);
    if (!priced.length) { sec.hidden = true; return; }
    sec.hidden = false;
    const disc = p => { const pi = priceInfo(p); return pi.old ? pi.old - pi.price : 0; };
    const byType = {};
    priced.forEach(p => { (byType[p.type] = byType[p.type] || []).push(p); });
    const picks = [];
    Object.keys(byType).sort().forEach(t => { const arr = byType[t].slice().sort((a, b) => disc(b) - disc(a)); if (arr[0]) picks.push(arr[0]); });
    priced.slice().sort((a, b) => disc(b) - disc(a)).forEach(p => { if (picks.length < 8 && picks.indexOf(p) < 0) picks.push(p); });
    box.innerHTML = picks.slice(0, 8).map(card).join("");
  }
  build(); bind(); sync(); render(); deals(); reco();
})();
