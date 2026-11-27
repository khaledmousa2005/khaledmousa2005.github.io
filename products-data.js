/* ==========================================================
   products-data.js  —  مصدر بيانات المنتجات الوحيد للموقع كله
   عدّل الأسعار والمنتجات هنا بس، وهتتغير في: الرئيسية، المنتجات،
   السلة، وصفحات تفاصيل المنتج.

   الحقول:
   id         : كود ثابت (إنجليزي، من غير مسافات)
   name       : الاسم اللي بيظهر
   type       : laptop | tablet | desktop
   brand      : الماركة
   condition  : "جديد" أو "مستعمل"
   price      : السعر الحالي بالجنيه (رقم)
   oldPrice   : السعر قبل الخصم (اختياري)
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
const PRICE_NOTE = "السعر تقريبي حسب السوق، يتأكد عند الطلب";
const PRODUCTS = [
  { id: "lenovo-loq", name: "Lenovo LOQ", type: "laptop", brand: "Lenovo", condition: "جديد",
    price: 64999, image: "", notes: ["للمواصفات الكاملة اسأل على واتساب"] },

  { id: "tab-a6", name: "Samsung Tab A6", type: "tablet", brand: "Samsung", condition: "مستعمل",
    price: 2700, oldPrice: 3000, ram: 2, storage: "32GB", image: "t6.jpg",
    notes: ["مع الكرتونة والشاحن الأصلي"] },
  { id: "tab-a7-t509", name: "Samsung Tab A7 T509", type: "tablet", brand: "Samsung", condition: "مستعمل",
    price: 3600, oldPrice: 4000, ram: 3, storage: "32GB", image: "t7.jpg",
    notes: ["حالة ممتازة"] },
  { id: "tab-a7-t505", name: "Samsung Tab A7 T505", type: "tablet", brand: "Samsung", condition: "مستعمل",
    price: 3550, oldPrice: 3900, ram: 3, storage: "32GB", image: "t75.jpg",
    notes: ["بطارية قوية"] },

  { id: "dell-latitude-gen3", name: "Dell Latitude", type: "laptop", brand: "Dell", condition: "مستعمل",
    price: 4400, oldPrice: 5200, cpu: "Core i5", gen: 3, ram: 6, storage: "500GB", storageType: "HDD",
    screen: "15.6 بوصة", image: "del.jpg" },
  { id: "dell-e5440-gen4", name: "Dell Latitude E5440 (جيل 4)", type: "laptop", brand: "Dell", condition: "مستعمل",
    price: 5500, oldPrice: 6000, cpu: "Core i5", gen: 4, ram: 8, storage: "500GB",
    screen: "15.6 بوصة", image: "440.jpg" },
  { id: "dell-e5440-gen6", name: "Dell Latitude E5440 (جيل 6)", type: "laptop", brand: "Dell", condition: "مستعمل",
    price: 5800, oldPrice: 6500, cpu: "Core i5", gen: 6, ram: 8, storage: "256GB", storageType: "SSD",
    screen: "15.6 بوصة", image: "Dell-E5440-1.jpg" },
  { id: "hp-probook-3040", name: "HP ProBook 3040", type: "laptop", brand: "HP", condition: "مستعمل",
    price: 4100, oldPrice: 4700, cpu: "Core i5", gen: 3, ram: 6, storage: "320GB", storageType: "HDD",
    screen: "15.6 بوصة", image: "probook_.jpg" },
  { id: "hp-elitebook-e740", name: "HP EliteBook E740", type: "laptop", brand: "HP", condition: "مستعمل",
    price: 5000, oldPrice: 5700, cpu: "Core i3", gen: 3, ram: 8, storage: "256GB", storageType: "SSD",
    screen: "15.6 بوصة", image: "745.jpg" },
  { id: "desktop-i3-gen2", name: "كيسة كمبيوتر", type: "desktop", brand: "", condition: "مستعمل",
    price: 3700, oldPrice: 4200, cpu: "Core i3", gen: 2, ram: 4, storage: "500GB",
    notes: ["كارت شاشة داخلي"], image: "c3.avif" },

  { id: "dell-inspiron-3567", name: "Dell Inspiron 3567", type: "laptop", brand: "Dell", condition: "مستعمل",
    price: 6200, oldPrice: 6800, cpu: "Core i5-6200U", gen: 6, ram: 8, storage: "500GB", storageType: "HDD",
    image: "dellinsprean.webp", page: "product1.html" },
  { id: "hp-probook-450-g3", name: "HP ProBook 450 G3", type: "laptop", brand: "HP", condition: "مستعمل",
    price: 7800, oldPrice: 8400, cpu: "Core i5-6300U", gen: 6, ram: 8, storage: "256GB", storageType: "SSD",
    image: "hpPro450g2__1_.webp", page: "product2.html" },
  { id: "lenovo-thinkpad-t440", name: "Lenovo ThinkPad T440", type: "laptop", brand: "Lenovo", condition: "مستعمل",
    price: 9800, cpu: "Core i5-4300U", gen: 4, ram: 8, storage: "500GB", storageType: "HDD",
    image: "lenovothinkpad t4.jpg", page: "product3.html" },
  { id: "dell-e5440-i5-4210u", name: "Dell Latitude E5440", type: "laptop", brand: "Dell", condition: "مستعمل",
    price: 10200, cpu: "Core i5-4210U", gen: 4, ram: 8, storage: "240GB", storageType: "SSD",
    image: "dell e5440.webp", page: "product4.html" },
  { id: "lenovo-thinkpad-x240", name: "Lenovo ThinkPad X240", type: "laptop", brand: "Lenovo", condition: "مستعمل",
    price: 10000, cpu: "Core i5-4300U", gen: 4, ram: 8, storage: "256GB", storageType: "SSD",
    image: "x240.jpg" },
  { id: "hp-840-g1", name: "HP EliteBook 840 G1", type: "laptop", brand: "HP", condition: "مستعمل",
    price: 9600, image: "hp-elitebook-840-g1-touchscreen-laptops.jpg" },
  { id: "dell-e5450", name: "Dell Latitude E5450", type: "laptop", brand: "Dell", condition: "مستعمل",
    price: 11000, cpu: "Core i5-5300U", gen: 5, ram: 8, storage: "500GB", storageType: "HDD",
    image: "e5450.jpg" },
  { id: "hp-elitebook-840-g2", name: "HP EliteBook 840 G2", type: "laptop", brand: "HP", condition: "مستعمل",
    price: 11800, cpu: "Core i5-5300U", gen: 5, ram: 8, storage: "256GB", storageType: "SSD",
    image: "480g2.webp" },

  /* ---- أمثلة تحتاج تأكيد خالد (مفيش سعر ولا مواصفات): needsConfirm ---- */
  /* ---- أسعار تقريبية من السوق المصري (بحث 27 نوفمبر 2026) — محتاجة تأكيد خالد ----
     marketPrice:true بيظهر عليها PRICE_NOTE في الكارت وفي رسالة الواتساب.
     المصادر: priceteq.com/eg/guides/hp-laptop-prices-egypt (HP 15-FD0015NE ~36,480)،
     elnour-tech.com (IdeaPad Slim 3 15IRH10 ~26,999)، egyptlaptop.com و rayashop.com (Logitech M185 549)،
     ehabgroup.com (شنطة ICONZ 15.6 = 498). */
  { id: "mkt-hp-15-fd0015ne", name: "HP 15-fd0015ne", type: "laptop", brand: "HP", condition: "جديد",
    price: 36500, marketPrice: true, needsConfirm: true, cpu: "Core i5-1334U", ram: 8, storage: "512GB", storageType: "SSD", screen: "15.6 بوصة" },
  { id: "mkt-lenovo-slim3-15irh10", name: "Lenovo IdeaPad Slim 3 15IRH10", type: "laptop", brand: "Lenovo", condition: "جديد",
    price: 27000, marketPrice: true, needsConfirm: true, cpu: "Core i5-13420H", ram: 8, storage: "512GB", storageType: "SSD", screen: "15.3 بوصة" },
  { id: "mkt-logitech-m185", name: "ماوس لاسلكي Logitech M185", type: "accessory", brand: "Logitech", condition: "جديد",
    price: 550, marketPrice: true, needsConfirm: true },
  { id: "mkt-laptop-bag-15", name: "شنطة لابتوب 15.6 بوصة", type: "accessory", brand: "", condition: "جديد",
    price: 500, marketPrice: true, needsConfirm: true },

  { id: "ask-dell-used", name: "لابتوب Dell مستعمل (حسب المتاح)", type: "laptop", brand: "Dell", condition: "مستعمل",
    askPrice: true, needsConfirm: true, notes: ["الموديلات والأسعار المتاحة حاليًا عن طريق واتساب"] },
  { id: "ask-hp-used", name: "لابتوب HP مستعمل (حسب المتاح)", type: "laptop", brand: "HP", condition: "مستعمل",
    askPrice: true, needsConfirm: true, notes: ["الموديلات والأسعار المتاحة حاليًا عن طريق واتساب"] },
  { id: "ask-lenovo-used", name: "لابتوب Lenovo مستعمل (حسب المتاح)", type: "laptop", brand: "Lenovo", condition: "مستعمل",
    askPrice: true, needsConfirm: true, notes: ["الموديلات والأسعار المتاحة حاليًا عن طريق واتساب"] },
  { id: "ask-tablet-used", name: "تابلت مستعمل (حسب المتاح)", type: "tablet", brand: "", condition: "مستعمل",
    askPrice: true, needsConfirm: true, notes: ["الموديلات والأسعار المتاحة حاليًا عن طريق واتساب"] },
  { id: "ask-accessories", name: "إكسسوارات لابتوب أصلية", type: "accessory", brand: "", condition: "",
    askPrice: true, needsConfirm: true, notes: ["شنط، ماوس، شواحن وغيرها حسب المتاح"] },
  { id: "ask-spare-parts", name: "قطع غيار لابتوبات", type: "accessory", brand: "", condition: "",
    askPrice: true, needsConfirm: true, notes: ["بطاريات، هاردات، رامات حسب المتاح"] }
];

/* ==========================================================
   نظام العروض — كله مقفول (active:false) لحد ما خالد يأكد.
   لتشغيل عرض: خلّي active: true وعدّل القيمة. مفيش خصم بيظهر
   غير لو العرض شغال ولسه ما انتهاش (ends اختياري).
   ========================================================== */
const OFFERS = [
  // مثال: خصم نسبة على منتجات معينة (ids) أو على كل المنتجات (products: "all")
  { id: "example-percent", active: false, example: true,
    label: "عرض لفترة محدودة", kind: "percent", value: 10,
    products: ["dell-inspiron-3567"], ends: "" },
  // مثال: خصم مبلغ ثابت
  { id: "example-fixed", active: false, example: true,
    label: "خصم خاص", kind: "fixed", value: 200,
    products: ["hp-probook-450-g3"], ends: "" }
];

/* باقة (Bundle): أكتر من منتج بسعر واحد. السعر لازم خالد يحدده. */
const BUNDLES = [
  { id: "example-bundle", active: false, example: true,
    title: "باقة مثال: لابتوب + إكسسوار", items: ["dell-inspiron-3567"],
    bundlePrice: 0, note: "اكتب السعر الحقيقي وفعّل الباقة" }
];

/* أكواد الخصم (كوبون) — الحقل بيظهر في السلة. فاضي/مقفول لحد ما خالد يفعّل. */
const COUPONS = [
  { code: "EXAMPLE10", active: false, example: true, kind: "percent", value: 10 }
];

