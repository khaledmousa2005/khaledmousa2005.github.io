/* admin.js — أداة تعديل المنتجات: إضافة/تعديل/حذف + تصدير products-data.js جاهز للرفع
   بتشتغل محليًا في المتصفح بس. مفيش باسورد ومفيش سيرفر: اللي بيتعدل هنا بيتحفظ
   كمسودة على نفس الجهاز، والتصدير بيطلع ملف products-data.js يرفعه خالد مكان القديم. */
(() => {
  "use strict";
  if (typeof PRODUCTS === "undefined" || !window.EK) return;
  const { num, esc, imgSrc, priceInfo } = window.EK;
  const $ = id => document.getElementById(id);
  const DRAFT_KEY = "ek_admin_draft_v1";
  const TYPES = { laptop: "لابتوب", tablet: "تابلت", desktop: "كمبيوتر مكتبي", accessory: "إكسسوارات وقطع غيار" };

  /* ---------- المسودة ---------- */
  let items = loadDraft();
  let editing = -1; // -1 = مفيش محرر مفتوح
  function loadDraft() {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (Array.isArray(d) && d.length) return d;
    } catch (e) {}
    return PRODUCTS.map(p => JSON.parse(JSON.stringify(p)));
  }
  function saveDraft() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(items)); } catch (e) {}
    $("draftBanner").classList.toggle("show", true);
  }

  /* ---------- القايمة ---------- */
  function renderList() {
    const q = ($("admSearch").value || "").toLowerCase().trim();
    const t = $("admType").value;
    const host = $("adminList");
    const shown = [];
    items.forEach((p, i) => {
      if (t && p.type !== t) return;
      if (q && ![p.name, p.brand, p.cpu, p.id].filter(Boolean).join(" ").toLowerCase().includes(q)) return;
      shown.push({ p, i });
    });
    $("admCount").textContent = shown.length + " منتج من " + items.length;
    host.innerHTML = shown.map(({ p, i }) => {
      const pi = priceInfo(p);
      const price = pi.ask ? '<span class="price">السعر عند التواصل</span>'
        : '<span class="price">' + num(pi.price) + " ج" + (pi.old ? "<del>" + num(pi.old) + "</del>" : "") + "</span>";
      const flags =
        (p.condition ? '<span class="flag">' + esc(p.condition) + "</span>" : "") +
        (p.needsConfirm ? '<span class="flag warn">محتاج تأكيد</span>' : "") +
        (p.marketPrice ? '<span class="flag">سعر تقريبي</span>' : "") +
        (p.page ? '<span class="flag">صفحة تفاصيل</span>' : "");
      return '<div class="admin-row">' +
        '<img src="' + esc(imgSrc(p)) + '" alt="" onerror="this.onerror=null;this.src=\'placeholder-laptop.svg\'">' +
        '<div class="info"><strong>' + esc(p.name || "(بدون اسم)") + "</strong>" +
        "<span>" + esc(p.id) + " · " + esc(TYPES[p.type] || p.type || "—") + (p.brand ? " · " + esc(p.brand) : "") + "</span></div>" +
        '<div class="flags">' + flags + "</div>" + price +
        '<div class="row-actions">' +
        '<button class="btn-sm primary" data-edit="' + i + '">تعديل</button>' +
        '<button class="btn-sm danger" data-del="' + i + '">حذف</button>' +
        "</div></div>";
    }).join("") || '<p class="empty">مفيش منتجات مطابقة.</p>';
  }

  /* ---------- المحرر ---------- */
  const F = [
    ["name", "اسم المنتج *", "text"], ["type", "النوع *", "type"], ["brand", "الماركة", "text"],
    ["condition", "الحالة", "cond"], ["price", "السعر الحالي (جنيه)", "number"], ["oldPrice", "السعر قبل الخصم (اختياري)", "number"],
    ["cpu", "المعالج", "text"], ["gen", "الجيل (رقم)", "number"], ["ram", "الرام (جيجا)", "number"],
    ["storage", "التخزين (مثل 256GB)", "text"], ["storageType", "نوع التخزين", "stype"], ["screen", "الشاشة", "text"],
    ["image", "اسم ملف الصورة", "text"], ["page", "صفحة تفاصيل (اختياري)", "text"], ["id", "الكود (id) *", "text"]
  ];
  function openEditor(idx) {
    editing = idx;
    const p = idx >= 0 ? items[idx] : { id: "", name: "", type: "laptop", brand: "", condition: "مستعمل" };
    const ed = $("editor");
    ed.hidden = false;
    $("editorTitle").textContent = idx >= 0 ? "تعديل: " + (p.name || p.id) : "إضافة منتج جديد";
    const fields = F.map(([k, label, kind]) => {
      let input;
      if (kind === "type") {
        input = '<select data-f="' + k + '">' + Object.keys(TYPES).map(t => '<option value="' + t + '"' + (p.type === t ? " selected" : "") + ">" + TYPES[t] + "</option>").join("") + "</select>";
      } else if (kind === "cond") {
        input = '<select data-f="' + k + '">' + ["مستعمل", "جديد"].map(c => '<option' + (p.condition === c ? " selected" : "") + ">" + c + "</option>").join("") + "</select>";
      } else if (kind === "stype") {
        input = '<select data-f="' + k + '"><option value="">—</option>' + ["SSD", "HDD"].map(c => '<option' + (p.storageType === c ? " selected" : "") + ">" + c + "</option>").join("") + "</select>";
      } else {
        input = '<input type="' + kind + '" data-f="' + k + '" value="' + esc(p[k] !== undefined && p[k] !== null ? p[k] : "") + '">';
      }
      const hint = k === "id" ? '<span class="field-hint">إنجليزي من غير مسافات، بيتعمل تلقائي من الاسم</span>'
        : k === "image" ? '<span class="field-hint">ارفع الصورة على الموقع بنفس الاسم، أو سيبه فاضي للصورة المؤقتة</span>'
        : k === "page" ? '<span class="field-hint">مثل product1.html — سيبه فاضي لو مفيش</span>' : "";
      return "<label>" + label + input + hint + "</label>";
    }).join("");
    $("editorFields").innerHTML = fields +
      '<label class="full">ملاحظات (سطر لكل ملاحظة)<textarea data-f="notes" rows="3">' + esc((p.notes || []).join("\n")) + "</textarea></label>";
    $("chkAsk").checked = !!p.askPrice;
    $("chkMarket").checked = !!p.marketPrice;
    $("chkConfirm").checked = !!p.needsConfirm;
    $("imgFile").value = "";
    ed.scrollIntoView({ behavior: "smooth", block: "start" });
    updatePreview();
  }
  function closeEditor() { editing = -1; $("editor").hidden = true; }

  function readForm() {
    const p = {};
    document.querySelectorAll("#editorFields [data-f]").forEach(el => {
      const k = el.dataset.f;
      let v = el.value.trim();
      if (k === "notes") { const arr = v.split("\n").map(s => s.trim()).filter(Boolean); if (arr.length) p.notes = arr; return; }
      if (v === "") return;
      if (["price", "oldPrice", "gen", "ram"].includes(k)) { const n = Number(v); if (!isNaN(n) && n > 0) p[k] = n; return; }
      p[k] = v;
    });
    if ($("chkAsk").checked) { p.askPrice = true; delete p.price; delete p.oldPrice; }
    if ($("chkMarket").checked) p.marketPrice = true;
    if ($("chkConfirm").checked) p.needsConfirm = true;
    return p;
  }

  function slugify(name) {
    const s = (name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    return s || "item-" + String(Date.now()).slice(-5);
  }

  function saveFromForm() {
    const p = readForm();
    if (!p.name) { alert("اكتب اسم المنتج الأول"); return; }
    if (!p.id) p.id = slugify(p.name);
    if (!p.askPrice && !p.price) { alert("اكتب السعر، أو فعّل «اسأل عن السعر»"); return; }
    const dup = items.findIndex((x, i) => x.id === p.id && i !== editing);
    if (dup >= 0) { alert("الكود (id) ده مستخدم قبل كده لمنتج تاني: " + items[dup].name); return; }
    if (editing >= 0) {
      const keep = items[editing];
      Object.keys(keep).forEach(k => { if (!(k in p)) delete keep[k]; });
      Object.assign(keep, p);
    } else {
      items.unshift(p);
    }
    saveDraft(); closeEditor(); renderList();
  }

  /* ---------- المعاينة ---------- */
  function updatePreview() {
    const p = readForm();
    if (!p.name && !p.price) { $("previewHost").innerHTML = '<p class="empty">املأ البيانات وهتشوف شكل الكارت هنا.</p>'; return; }
    const pi = priceInfo(p);
    const specs = [];
    if (p.cpu || p.gen) specs.push((p.cpu || "") + (p.gen ? " - الجيل " + p.gen : ""));
    if (p.ram) specs.push("الرام: " + p.ram + " جيجا");
    if (p.storage) specs.push("التخزين: " + p.storage + (p.storageType ? " " + p.storageType : ""));
    if (p.screen) specs.push("الشاشة: " + p.screen);
    (p.notes || []).forEach(n => specs.push(n));
    const badges = (p.condition === "جديد" ? '<span class="badge badge-new">جديد</span>' : "") +
      (p.needsConfirm ? '<span class="badge badge-ask">متاح عند الطلب</span>' : "");
    const price = pi.ask ? '<span class="price price-ask">السعر عند التواصل</span>'
      : '<span class="price">' + (pi.old ? "<del>" + num(pi.old) + "</del> " : "") + num(pi.price) + " جنيه</span>";
    $("previewHost").innerHTML = '<article class="product-card visible"><div class="badges">' + badges + "</div>" +
      '<img src="' + esc(imgSrc(p)) + '" alt="" onerror="this.onerror=null;this.src=\'placeholder-' + esc(p.type || "laptop") + '.svg\'">' +
      "<h3>" + esc(p.name || "اسم المنتج") + "</h3>" +
      (specs.length ? '<ul class="specs">' + specs.map(s => "<li>" + esc(s) + "</li>").join("") + "</ul>" : "") +
      '<div class="card-price">' + price + "</div>" +
      (pi.market && typeof PRICE_NOTE !== "undefined" ? '<p class="price-note">' + esc(PRICE_NOTE) + "</p>" : "") +
      '<div class="card-actions"><button class="btn btn-primary">أضف للسلة</button><button class="wh-btn">اطلب واتساب</button></div></article>';
  }

  /* ---------- التصدير: نفس شكل products-data.js بالظبط ---------- */
  const ORDER = ["id", "name", "type", "brand", "condition", "price", "oldPrice", "askPrice", "marketPrice", "needsConfirm", "cpu", "gen", "ram", "storage", "storageType", "screen", "image", "page", "notes"];
  function lit(v) {
    if (typeof v === "string") return JSON.stringify(v);
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    if (Array.isArray(v)) return "[" + v.map(lit).join(", ") + "]";
    return JSON.stringify(v);
  }
  function objLiteral(o, indent) {
    const keys = Object.keys(o).filter(k => o[k] !== undefined && o[k] !== null && !(Array.isArray(o[k]) && !o[k].length));
    const parts = keys.map(k => k + ": " + lit(o[k]));
    if (parts.join(", ").length <= 88) return "{ " + parts.join(", ") + " }";
    const splitAt = Math.min(5, Math.max(1, Math.ceil(parts.length / 2)));
    return "{ " + parts.slice(0, splitAt).join(", ") + ",\n" + indent + "  " + parts.slice(splitAt).join(", ") + " }";
  }
  function productLiteral(p) {
    const ordered = {};
    ORDER.forEach(k => { if (p[k] !== undefined) ordered[k] = p[k]; });
    Object.keys(p).forEach(k => { if (!(k in ordered)) ordered[k] = p[k]; });
    return objLiteral(ordered, "  ");
  }
  function buildFileText() {
    const head = `/* ==========================================================
   products-data.js  —  مصدر بيانات المنتجات الوحيد للموقع كله
   عدّل الأسعار والمنتجات هنا بس، وهتتغير في: الرئيسية، المنتجات،
   السلة، وصفحات تفاصيل المنتج.

   الحقول:
   id         : كود ثابت (إنجليزي، من غير مسافات)
   name       : الاسم اللي بيظهر
   type       : laptop | tablet | desktop | accessory
   brand      : الماركة
   condition  : "جديد" أو "مستعمل"
   price      : السعر الحالي بالجنيه (رقم)
   oldPrice   : السعر قبل الخصم (اختياري)
   askPrice   : true = السعر عند التواصل (من غير سعر)
   marketPrice: true = سعر تقريبي من السوق (بيظهر PRICE_NOTE)
   needsConfirm: true = محتاج تأكيد (بيظهر "متاح عند الطلب")
   cpu / gen  : المعالج والجيل (اختياري)
   ram        : الرام بالجيجا (رقم، اختياري)
   storage    : "256GB" مثلًا (اختياري)
   storageType: "SSD" أو "HDD" (اختياري، اكتبه بس لو متأكد)
   screen     : الشاشة (اختياري)
   notes      : ملاحظات قصيرة (اختياري)
   image      : اسم ملف الصورة (اختياري)
   page       : صفحة التفاصيل (اختياري)
   لو حقل مش معروف سيبه فاضي — الموقع مش بيخترع مواصفات.
   ========================================================== */
`;
    const offersBlock = `
/* ==========================================================
   نظام العروض — كله مقفول (active:false) لحد ما خالد يأكد.
   لتشغيل عرض: خلّي active: true وعدّل القيمة. مفيش خصم بيظهر
   غير لو العرض شغال ولسه ما انتهاش (ends اختياري).
   ========================================================== */
const OFFERS = [
${(typeof OFFERS !== "undefined" ? OFFERS : []).map(o => "  " + objLiteral(o, "  ")).join(",\n")}
];

/* باقة (Bundle): أكتر من منتج بسعر واحد. السعر لازم خالد يحدده. */
const BUNDLES = [
${(typeof BUNDLES !== "undefined" ? BUNDLES : []).map(o => "  " + objLiteral(o, "  ")).join(",\n")}
];

/* أكواد الخصم (كوبون) — الحقل بيظهر في السلة. فاضي/مقفول لحد ما خالد يفعّل. */
const COUPONS = [
${(typeof COUPONS !== "undefined" ? COUPONS : []).map(o => "  " + objLiteral(o, "  ")).join(",\n")}
];
`;
    return head +
      "const PRICE_NOTE = " + lit(typeof PRICE_NOTE !== "undefined" ? PRICE_NOTE : "") + ";\n" +
      "const PRODUCTS = [\n" + items.map(p => "  " + productLiteral(p)).join(",\n\n") + "\n];\n" + offersBlock;
  }

  function download() {
    const blob = new Blob([buildFileText()], { type: "text/javascript;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "products-data.js";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    $("exportMsg").textContent = "اتحمّل ✅ ارفعه على GitHub مكان products-data.js القديم";
  }
  function copyCode() {
    const done = () => { $("exportMsg").textContent = "اتنسخ ✅"; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(buildFileText()).then(done, () => fallbackCopy(done));
    else fallbackCopy(done);
  }
  function fallbackCopy(done) {
    const ta = document.createElement("textarea");
    ta.value = buildFileText(); document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); done(); } catch (e) {}
    ta.remove();
  }

  /* ---------- ربط الأحداث ---------- */
  $("admSearch").addEventListener("input", renderList);
  $("admType").addEventListener("change", renderList);
  $("btnAdd").addEventListener("click", () => openEditor(-1));
  $("btnDownload").addEventListener("click", download);
  $("btnCopy").addEventListener("click", copyCode);
  $("btnReset").addEventListener("click", () => {
    if (!confirm("هيمسح كل تعديلاتك ويرجع لنسخة الموقع الأصلية. متأكد؟")) return;
    localStorage.removeItem(DRAFT_KEY);
    items = loadDraft(); closeEditor(); renderList();
    $("draftBanner").classList.remove("show");
    $("exportMsg").textContent = "";
  });
  $("adminList").addEventListener("click", e => {
    const eb = e.target.closest("[data-edit]");
    const db = e.target.closest("[data-del]");
    if (eb) { openEditor(+eb.dataset.edit); return; }
    if (db) {
      const i = +db.dataset.del;
      if (db.dataset.confirm) { items.splice(i, 1); saveDraft(); renderList(); }
      else { db.dataset.confirm = "1"; db.textContent = "متأكد؟ اضغط تاني"; setTimeout(() => { delete db.dataset.confirm; db.textContent = "حذف"; }, 3000); }
    }
  });
  $("editor").addEventListener("input", updatePreview);
  $("editor").addEventListener("change", updatePreview);
  $("btnSave").addEventListener("click", saveFromForm);
  $("btnCancel").addEventListener("click", closeEditor);
  $("imgFile").addEventListener("change", e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const inp = document.querySelector('#editorFields [data-f="image"]');
    if (inp && !inp.value) inp.value = f.name;
    updatePreview();
  });
  document.addEventListener("input", e => {
    if (e.target.matches('[data-f="name"]') && editing < 0) {
      const idInp = document.querySelector('[data-f="id"]');
      if (idInp && !idInp.dataset.touched) idInp.value = slugify(e.target.value);
    }
    if (e.target.matches('[data-f="id"]')) e.target.dataset.touched = "1";
  });

  /* جاهز */
  if (localStorage.getItem(DRAFT_KEY)) $("draftBanner").classList.add("show");
  renderList();
  if (location.hash === "#new") openEditor(-1);

  /* للاختبار ولأدوات مستقبلية */
  window.EK_ADMIN = { buildFileText, openEditor, getItems: () => items };
})();
