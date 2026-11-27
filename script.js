/* script.js — السكربت المشترك لكل صفحات الخالد تك
   (قائمة الموبايل، الوضع الداكن، السلة، أزرار واتساب، صفحة الخدمات)
   رقم الواتساب الوحيد للموقع كله: WHATSAPP_NUMBER */
(() => {
  "use strict";
  const WHATSAPP_NUMBER = "201156062656";
  const CART_KEY = "ec_cart";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const num = v => Number(v || 0).toLocaleString("ar-EG");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const hasData = typeof PRODUCTS !== "undefined";
  const P = hasData ? PRODUCTS : [];
  const OFF = typeof OFFERS !== "undefined" ? OFFERS : [];
  const BUN = typeof BUNDLES !== "undefined" ? BUNDLES : [];
  const COUP = typeof COUPONS !== "undefined" ? COUPONS : [];
  const byId = id => P.find(p => p.id === id);
  const waLink = text => "https://wa.me/" + WHATSAPP_NUMBER + (text ? "?text=" + encodeURIComponent(text) : "");

  /* ---------- الصور ---------- */
  const imgSrc = p => p.image ? encodeURI(p.image) : "placeholder-" + (p.type || "laptop") + ".svg";

  /* ---------- العروض ---------- */
  const offerLive = o => o && o.active && !(o.ends && new Date(o.ends + "T23:59:59") < new Date());
  function priceInfo(p) {
    if (!p || p.askPrice || !p.price) return { ask: true };
    let price = p.price, old = p.oldPrice || 0, badge = "";
    for (const o of OFF) {
      if (!offerLive(o)) continue;
      if (!(o.products === "all" || (o.products || []).includes(p.id))) continue;
      const d = o.kind === "percent" ? Math.round(p.price * o.value / 100) : Number(o.value);
      const np = Math.max(0, p.price - d);
      if (np < price) { price = np; old = p.price; badge = o.label || "عرض"; }
    }
    return { price, old: old > price ? old : 0, badge, market: !!p.marketPrice };
  }

  /* ---------- السلة ---------- */
  function readRaw() { try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch (e) { return []; } }
  function getCart() {
    // يقبل الشكل القديم (title/price) ويحوله لـ {id, qty} حسب بيانات المنتجات
    const out = [];
    readRaw().forEach(it => {
      if (!it) return;
      let id = it.id;
      if (!byId(id) && !String(id).startsWith("bundle:")) {
        const m = P.find(p => p.name === it.title || p.name === it.id);
        id = m ? m.id : null;
      }
      if (!id) return;
      const qty = Math.max(1, Math.min(99, Number(it.qty) || 1));
      const ex = out.find(o => o.id === id);
      if (ex) ex.qty = Math.min(99, ex.qty + qty); else out.push({ id, qty });
    });
    return out;
  }
  function saveCart(c) { localStorage.setItem(CART_KEY, JSON.stringify(c.map(({ id, qty }) => ({ id, qty })))); refreshCart(); document.dispatchEvent(new CustomEvent("ek-cart")); }
  function lineOf(it) {
    if (String(it.id).startsWith("bundle:")) {
      const b = BUN.find(x => "bundle:" + x.id === it.id);
      if (!b || !offerLive(b) || !b.bundlePrice) return null;
      return { id: it.id, qty: it.qty, name: b.title, price: b.bundlePrice, image: "", type: "accessory", bundle: b };
    }
    const p = byId(it.id); if (!p) return null;
    const pi = priceInfo(p);
    return { id: it.id, qty: it.qty, name: p.name, price: pi.ask ? null : pi.price, image: imgSrc(p), type: p.type, p };
  }
  function lines() { return getCart().map(lineOf).filter(Boolean); }
  function addToCart(id, qty = 1) {
    const c = getCart(); const ex = c.find(i => i.id === id);
    if (ex) ex.qty = Math.min(99, ex.qty + qty); else c.push({ id, qty });
    saveCart(c);
  }
  function setQty(id, q) { const c = getCart(); const it = c.find(i => i.id === id); if (!it) return; it.qty = Math.max(1, Math.min(99, q)); saveCart(c); }
  function removeFromCart(id) { saveCart(getCart().filter(i => i.id !== id)); }
  function clearCart() { localStorage.removeItem(CART_KEY); refreshCart(); document.dispatchEvent(new CustomEvent("ek-cart")); }

  /* كوبون */
  function getCoupon() {
    const code = (localStorage.getItem("ec_coupon") || "").toUpperCase();
    const c = COUP.find(x => x.code.toUpperCase() === code && x.active);
    return c || null;
  }
  function applyCoupon(code) {
    code = String(code || "").trim().toUpperCase();
    if (!code) { localStorage.removeItem("ec_coupon"); return { ok: false, msg: "اكتب الكود الأول" }; }
    const c = COUP.find(x => x.code.toUpperCase() === code && x.active);
    if (!c) { localStorage.removeItem("ec_coupon"); return { ok: false, msg: "الكود غير صحيح أو غير مفعّل" }; }
    localStorage.setItem("ec_coupon", c.code);
    return { ok: true, msg: "تم تطبيق الكود " + c.code };
  }
  function totals(ls, shipping) {
    ls = ls || lines();
    const priced = ls.filter(l => l.price != null);
    const subtotal = priced.reduce((s, l) => s + l.price * l.qty, 0);
    const c = getCoupon();
    const discount = c ? Math.min(subtotal, c.kind === "percent" ? Math.round(subtotal * c.value / 100) : Number(c.value)) : 0;
    const ask = ls.filter(l => l.price == null);
    return { subtotal, discount, coupon: c, ship: shipping || 0, total: subtotal - discount + (shipping || 0), ask };
  }
  function orderText(extra) {
    const ls = lines(); const t = totals(ls, extra && extra.shipping);
    const note = typeof PRICE_NOTE !== "undefined" ? PRICE_NOTE : "";
    const rows = ls.map(l => "- " + l.name + " × " + l.qty + (l.price == null ? " — السعر عند التواصل" : " — " + num(l.price) + " ج" + (l.p && l.p.marketPrice ? " (" + note + ")" : ""))).join("\n");
    let m = "مرحبًا، عايز أطلب من موقع الخالد تك:\n\n" + rows + "\n\n";
    m += "الإجمالي الفرعي: " + num(t.subtotal) + " ج\n";
    if (t.discount) m += "خصم الكوبون (" + t.coupon.code + "): -" + num(t.discount) + " ج\n";
    if (extra && extra.shippingLabel) m += "الشحن: " + extra.shippingLabel + "\n";
    m += "الإجمالي: " + num(t.total) + " ج" + (t.ask.length ? " (غير شامل المنتجات اللي سعرها عند التواصل)" : "") + "\n";
    if (extra && extra.customer) m += "\n" + extra.customer + "\n";
    return m;
  }

  /* ---------- ويدجت السلة العائم + عدّاد ---------- */
  function ensureWidget() {
    if (document.getElementById("cartWidget") || /cart\.html$/.test(location.pathname)) return;
    const w = document.createElement("div");
    w.id = "cartWidget"; w.className = "cart-widget";
    w.innerHTML = '<button id="openCartBtn" class="cart-btn" aria-expanded="false" aria-controls="miniCart"><i class="fa-solid fa-cart-shopping"></i><span>السلة</span><span class="cart-badge" data-cart-count>0</span></button>' +
      '<div id="miniCart" class="minicart" role="dialog" aria-label="محتوى السلة" hidden><div class="header"><strong>سلة التسوق</strong><button id="miniClose" aria-label="إغلاق">✖</button></div><div id="miniItems" class="items" aria-live="polite"></div><div class="footer"><div id="miniTotal"></div><a href="cart.html" class="btn view">عرض السلة</a></div></div>';
    document.body.appendChild(w);
    $("#openCartBtn", w).addEventListener("click", () => {
      const mc = $("#miniCart", w); mc.hidden = !mc.hidden; $("#openCartBtn", w).setAttribute("aria-expanded", String(!mc.hidden)); renderMini();
    });
    $("#miniClose", w).addEventListener("click", () => { $("#miniCart", w).hidden = true; });
  }
  function renderMini() {
    const box = $("#miniItems"); if (!box) return;
    const ls = lines();
    if (!ls.length) { box.innerHTML = '<div class="mini-empty">السلة فاضية</div>'; $("#miniTotal").textContent = ""; return; }
    box.innerHTML = ls.map(l => '<div class="item"><img src="' + esc(l.image) + '" alt=""><div class="meta"><b>' + esc(l.name) + '</b><div>' + (l.price == null ? "السعر عند التواصل" : num(l.price) + " ج") + " × " + l.qty + '</div></div><button class="miniRemove" data-id="' + esc(l.id) + '" aria-label="حذف">حذف</button></div>').join("");
    $$(".miniRemove", box).forEach(b => b.addEventListener("click", () => removeFromCart(b.dataset.id)));
    $("#miniTotal").textContent = "الإجمالي: " + num(totals(ls).total) + " ج";
  }
  function refreshCart() {
    const n = getCart().reduce((s, i) => s + i.qty, 0);
    $$("[data-cart-count]").forEach(e => { e.textContent = n; e.hidden = false; });
    renderMini();
  }

  /* ---------- أزرار المنتجات (أي صفحة) ---------- */
  function wireButtons() {
    document.addEventListener("click", e => {
      const add = e.target.closest("[data-add]");
      if (add) {
        e.preventDefault(); addToCart(add.dataset.add);
        const old = add.innerHTML; add.innerHTML = "تمت الإضافة ✓"; add.disabled = true;
        setTimeout(() => { add.innerHTML = old; add.disabled = false; }, 1100);
        return;
      }
      const wa = e.target.closest("[data-wa]");
      if (wa) {
        e.preventDefault(); const p = byId(wa.dataset.wa);
        const name = p ? p.name : wa.dataset.wa; const pi = p ? priceInfo(p) : {};
        const msg = "مرحبًا، عايز أطلب: " + name + (pi.price ? " (" + num(pi.price) + " ج" + (pi.market && typeof PRICE_NOTE !== "undefined" ? " - " + PRICE_NOTE : "") + ")" : "") + "\nياريت تأكدلي التوافر والسعر.";
        window.open(waLink(msg), "_blank", "noopener");
      }
    });
  }

  /* ---------- قائمة الموبايل / الوضع الداكن / للأعلى / reveal ---------- */
  function ui() {
    const burger = $("#ekBurger"), menu = $("#ekMenu");
    if (burger && menu) {
      burger.addEventListener("click", () => { const o = menu.classList.toggle("show"); burger.setAttribute("aria-expanded", String(o)); });
      $$(".ek-link", menu).forEach(l => l.addEventListener("click", () => menu.classList.remove("show")));
    }
    /* الوضع الداكن هو الافتراضي؛ التبديل بيضيف light-mode على <html> وبيتخزن في localStorage */
    const btns = $$("#darkModeToggle, #darkModeToggleNav");
    const applyLight = l => { document.documentElement.classList.toggle("light-mode", l); btns.forEach(b => b.textContent = l ? "🌙" : "☀"); };
    applyLight(localStorage.getItem("theme") === "light");
    btns.forEach(b => b.addEventListener("click", () => { const l = !document.documentElement.classList.contains("light-mode"); applyLight(l); localStorage.setItem("theme", l ? "light" : "dark"); }));
    const top = $("#scrollTopBtn");
    const onScroll = () => { if (top) top.classList.toggle("show", (window.scrollY || 0) > 300); reveal(); };
    if (top) top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("load", onScroll);
    onScroll();
  }
  function reveal() {
    $$(".product-card, .offer-card, .about-content, .founder-img, .why-card, .testimonial-card, .service-card, .step-card, .services-hero-card, .about-section, .about-stat-card, .founder-card, .deal-card, .register-card").forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight - 40) el.classList.add("visible");
    });
  }

  /* ---------- فورم الطلب في الرئيسية -> واتساب ---------- */
  function orderForm() {
    const f = $("#orderFormMain"); if (!f) return;
    f.addEventListener("submit", e => {
      e.preventDefault();
      const g = id => ($("#" + id) ? $("#" + id).value.trim() : "");
      const msg = "طلب من موقع الخالد تك:\nالمنتج: " + g("productName") + " (" + g("productType") + ")\nالاسم: " + g("fullName") + "\nالهاتف: " + g("phoneNumber") + (g("emailAddr") ? "\nالبريد: " + g("emailAddr") : "") + "\nطريقة التواصل: " + g("contactMethod") + "\nالعنوان: " + g("address");
      window.open(waLink(msg), "_blank", "noopener");
    });
  }

  /* ---------- صفحة الخدمات: اختيار خدمة -> واتساب ---------- */
  function servicesPage() {
    const cards = $$(".service-card[data-service]"), panel = $("#serviceContactPanel"), t = $("#selectedServiceTitle"), x = $("#selectedServiceText"), b = $("#serviceWhatsAppBtn");
    if (!cards.length || !panel || !t || !x || !b) return;
    let sel = null;
    cards.forEach(c => c.addEventListener("click", () => {
      sel = c.dataset.service || c.textContent.trim();
      cards.forEach(k => k.classList.remove("selected")); c.classList.add("selected");
      t.textContent = "الخدمة المختارة: " + sel; x.textContent = "اضغط على الزر للتواصل معنا على واتساب بخصوص الخدمة دي."; b.disabled = false;
      panel.scrollIntoView({ behavior: "smooth", block: "center" });
    }));
    b.addEventListener("click", e => { e.preventDefault(); if (sel) window.open(waLink("مرحبًا، أريد الاستفسار أو حجز خدمة: " + sel), "_blank", "noopener"); });
  }

  /* ---------- فورم التسجيل + الاقتراحات (بيبعتوا على واتساب، مفيش باك إند) ----------
     لو خالد عمل endpoint للفورم (Formspree مثلًا) يحط الرابط هنا مرة واحدة،
     والفورمز هتبعت عليه أولًا، ولو فشل بترجع تفتح واتساب تلقائيًا.
     ممنوع نطلب أو نخزن باسورد في أي فورم. */
  const FORM_ENDPOINT = "";
  const arDigits = "٠١٢٣٤٥٦٧٨٩";
  const normPhone = v => String(v || "").replace(/[\s-]/g, "").replace(/[٠-٩]/g, d => arDigits.indexOf(d));
  const validPhone = v => /^01[0125][0-9]{8}$/.test(normPhone(v));
  const validEmail = v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  async function sendForm(payload, waText) {
    if (FORM_ENDPOINT) {
      try {
        const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) });
        if (r.ok) return;
      } catch (e) { /* لو الـ endpoint فشل بنرجع للواتساب */ }
    }
    window.open(waLink(waText), "_blank", "noopener");
  }
  function wireEkForm(formSel, errSel, thanksSel, build) {
    const f = $(formSel); if (!f) return;
    f.addEventListener("submit", async e => {
      e.preventDefault();
      const err = $(errSel);
      const res = build();
      if (res.err) { if (err) { err.textContent = res.err; err.hidden = false; } return; }
      if (err) err.hidden = true;
      const btn = f.querySelector('[type="submit"]'); if (btn) btn.disabled = true;
      await sendForm(res.payload, res.text);
      if (btn) btn.disabled = false;
      const th = $(thanksSel);
      if (th) { f.hidden = true; th.hidden = false; th.scrollIntoView({ behavior: "smooth", block: "center" }); }
    });
  }
  function registerFormWire() {
    wireEkForm("#registerForm", "#regErr", "#regThanks", () => {
      const v = s => { const el = $(s); return el ? el.value.trim() : "" };
      const name = v("#regName"), phone = normPhone(v("#regPhone")), email = v("#regEmail");
      const interests = $$("#registerForm .interests input:checked").map(c => c.value);
      if (!name) return { err: "اكتب اسمك الأول" };
      if (!validPhone(phone)) return { err: "اكتب رقم موبايل مصري صحيح (11 رقم ويبدأ بـ 01)" };
      if (!validEmail(email)) return { err: "البريد الإلكتروني مش مكتوب صح" };
      const rows = ["تسجيل جديد في قايمة عروض الخالد تك:", "الاسم: " + name, "الموبايل: " + phone];
      if (email) rows.push("البريد: " + email);
      if (interests.length) rows.push("مهتم بـ: " + interests.join("، "));
      return { payload: { kind: "register", name, phone, email, interests }, text: rows.join("\n") };
    });
  }
  function suggestFormWire() {
    wireEkForm("#suggestForm", "#sugErr", "#sugThanks", () => {
      const v = s => { const el = $(s); return el ? el.value.trim() : "" };
      const name = v("#sugName"), contact = v("#sugContact"), kind = v("#sugType") || "اقتراح", msg = v("#sugMsg");
      if (!name) return { err: "اكتب اسمك الأول" };
      if (msg.length < 5) return { err: "اكتب رسالتك (5 حروف على الأقل)" };
      const rows = [kind + " - رسالة من موقع الخالد تك:", "الاسم: " + name];
      if (contact) rows.push("التواصل: " + contact);
      rows.push("الرسالة: " + msg);
      return { payload: { kind, name, contact, message: msg }, text: rows.join("\n") };
    });
  }

  window.EK = { WHATSAPP_NUMBER, waLink, num, esc, imgSrc, priceInfo, byId, getCart, lines, totals, addToCart, setQty, removeFromCart, clearCart, applyCoupon, getCoupon, orderText, offerLive, saveCart, FORM_ENDPOINT };
  const init = () => { ui(); ensureWidget(); wireButtons(); orderForm(); servicesPage(); registerFormWire(); suggestFormWire(); refreshCart(); document.addEventListener("ek-cart", refreshCart); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
