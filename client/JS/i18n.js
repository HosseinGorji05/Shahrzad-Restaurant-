// Bilingual (English / Farsi) support for the Shahrzad website.
// Self-contained: injects the language switcher, styles, font and applies
// translations + RTL based on the language saved in localStorage.

(function () {
  const STORAGE_KEY = "siteLang";

  // English -> Farsi dictionary for every visible string on the site.
  const FA = {
    // Navbar
    "Home": "خانه",
    "Menu": "منو",
    "Contact": "تماس",
    "About Us": "درباره ما",
    "Favorites": "علاقه‌مندی‌ها",
    "Login / Sign Up": "ورود / ثبت‌نام",
    "Log Out": "خروج",

    // Hero / home
    "Shahrzad Restaurant": "رستوران شهرزاد",
    "View Menu": "مشاهده منو",
    "Our Story": "داستان ما",
    "Best in Tehran": "بهترین در تهران",
    "Fresh Ingredients": "مواد اولیه تازه",
    "Only the finest, locally sourced ingredients in every dish we serve.":
      "بهترین مواد اولیه محلی در هر غذایی که سرو می‌کنیم.",
    "Authentic Recipes": "دستورهای اصیل",
    "Traditional flavors blended with modern techniques for a unique taste.":
      "طعم‌های سنتی با تکنیک‌های مدرن برای تجربه‌ای منحصربه‌فرد.",
    "Cozy Atmosphere": "فضای دلنشین",
    "A warm, welcoming space perfect for family dinners and gatherings.":
      "فضایی گرم و صمیمی، مناسب برای دورهمی‌های خانوادگی.",

    // Customer reviews
    "What Our Customers Say": "نظر مشتریان ما",
    "Sample reviews for now. Real ones are coming soon.":
      "فعلاً نظرات نمونه هستند. نظرات واقعی به‌زودی اضافه می‌شوند.",
    "The koobideh was juicy, and the rice was light and fluffy.":
      "کوبیده آبدار بود و برنج سبک و خوش‌پخت",
    "Zereshk polo that tastes just like home cooking.":
      "زرشک پلویی که درست طعم غذای خانگی را می‌دهد",
    "A warm, cozy place for a family dinner.":
      "جایی گرم و دلنشین برای یک شام خانوادگی",
    "The ghormeh sabzi was rich, fragrant, and full of flavor.":
      "قرمه سبزی جاافتاده، خوش‌عطر و پر از طعم بود",
    "The joojeh kebab was tender and grilled just right.":
      "جوجه کباب نرم بود و به اندازه کباب شده بود",
    "Friendly service and generous portions.":
      "برخورد صمیمانه و غذای پر و پیمان",
    "Sample Guest": "مهمان نمونه",
    "Sample review": "نظر نمونه",
    "Follow us for daily specials and updates":
      "ما را دنبال کنید تا از پیشنهادهای روزانه باخبر شوید",
    "© 2026 Shahrzad Restaurant. All rights reserved.":
      "© ۱۴۰۵ رستوران شهرزاد. تمامی حقوق محفوظ است.",

    // Page headers
    "Our Menu": "منوی ما",
    "Authentic Persian kebabs, stews, and rice dishes":
      "کباب‌ها، خورش‌ها و پلوهای اصیل ایرانی",
    "TODO: about page tagline": "TODO: شعار صفحه درباره ما",
    "Get in Touch": "تماس با ما",
    "We'd love to hear from you — visit us or reach out anytime":
      "خوشحال می‌شویم از شما بشنویم — هر زمان به ما سر بزنید",

    // About stats
    "TODO: stat 1": "TODO: آمار ۱",
    "TODO: stat 1 label": "TODO: عنوان آمار ۱",
    "TODO: stat 2": "TODO: آمار ۲",
    "TODO: stat 2 label": "TODO: عنوان آمار ۲",
    "TODO: stat 3": "TODO: آمار ۳",
    "TODO: stat 3 label": "TODO: عنوان آمار ۳",

    // Shared
    "Contact With Us": "با ما در تماس باشید",

    // Menu page
    "My Favorites": "علاقه‌مندی‌های من",
    "Choose:": "انتخاب کنید:",
    "One Person": "یک نفره",
    "Medium": "متوسط",
    "Two Persons": "دو نفره",
    "Family": "خانواده",
    "Standard": "استاندارد",
    "Price on request": "تماس بگیرید",
    "Single": "تک",
    "Double": "دوبل",
    "Add to Favorites": "افزودن به علاقه‌مندی‌ها",
    "Added to Favorites!": "به علاقه‌مندی‌ها اضافه شد!",
    "Already Favorited!": "قبلاً اضافه شده!",
    "Remove": "حذف",

    // Item names
    "Chelo Koobideh (Single Skewer)": "چلو کوبیده تک سیخ",
    "Chelo Koobideh": "چلو کوبیده",
    "Kebab Barg": "کباب برگ",
    "TODO: item name 4": "TODO: نام فارسی آیتم ۴",
    "Joojeh Kebab": "جوجه کباب",
    "TODO: item name 7": "TODO: نام فارسی آیتم ۷",
    "Vaziri Kebab": "وزیری",
    "Soltani Kebab": "سلطانی",
    "Chelo Loghmeh Zaferani": "چلو لقمه زعفرانی",
    "Chelo Mix Kebab": "چلو میکس",
    "Akbar Joojeh": "اکبر جوجه",
    "Chicken Schnitzel": "شنیسل مرغ",
    "Zereshk Polo": "زرشک پلو",
    "Baghali Polo with Chicken": "باقالی پلو با مرغ",
    "TODO: item name 16": "TODO: نام فارسی آیتم ۱۶",
    "TODO: item name 17": "TODO: نام فارسی آیتم ۱۷",
    "Chelo Mahi (Fish with Rice)": "چلو ماهی",
    "Chelo Ghormeh Sabzi": "چلو قرمه سبزی",
    "Chelo Gheymeh": "چلو قیمه",
    "TODO: item name 21": "TODO: نام فارسی آیتم ۲۱",
    "Gheymeh Bademjan": "قیمه بادمجان",
    "Barley Soup": "سوپ جو",
    "Chelo (Persian Rice)": "چلو",

    // Tags
    "TODO: tags": "TODO: برچسب‌ها",

    // About page
    "TODO: About us story": "TODO: داستان ما به فارسی",

    // Contact page
    "Phone Number": "شماره تلفن",
    "Instagram": "اینستاگرام",
    "Address": "آدرس",
    "TODO: address": "TODO: آدرس فارسی",
    "Opening Hours": "ساعات کاری",
    "TODO: opening hours": "TODO: ساعات کاری به فارسی",
    "TODO: phone number": "TODO: شماره تلفن",
    "TODO: Instagram handle": "TODO: شناسه اینستاگرام",

    // Signup / login page
    "Login": "ورود",
    "Sign Up": "ثبت‌نام",
    "Log in to your account": "به حساب خود وارد شوید",
    "Create a new account": "ساخت حساب جدید",
    "Email": "ایمیل",
    "Password": "رمز عبور",
    "Password (at least 6 characters)": "رمز عبور (حداقل ۶ کاراکتر)",
    "Logging in...": "در حال ورود...",
    "Signing up...": "در حال ثبت‌نام...",

    // Notifications / dynamic messages
    "Please log in to add favorites": "برای افزودن به علاقه‌مندی‌ها وارد شوید",
    "Please log in to see favorites":
      "برای مشاهده علاقه‌مندی‌ها وارد شوید",
    "User ID not found": "شناسه کاربر یافت نشد",
    "Item already in favorites!": "این مورد از قبل در علاقه‌مندی‌هاست!",
    "Added to favorites!": "به علاقه‌مندی‌ها اضافه شد!",
    "Failed to add to favorites": "افزودن به علاقه‌مندی‌ها ناموفق بود",
    "Error adding to favorites": "خطا در افزودن به علاقه‌مندی‌ها",
    "Item removed": "مورد حذف شد",
    "Failed to remove the item": "حذف مورد ناموفق بود",
    "Error removing favorite": "خطا در حذف علاقه‌مندی",
    "No favorites yet. Add some items from menu!":
      "هنوز علاقه‌مندی‌ای ندارید. از منو موارد دلخواه را اضافه کنید!",
    "Hello {name}": "سلام {name}",
    "Do you want to log out?": "آیا می‌خواهید خارج شوید؟",
    "Account created successfully!": "حساب با موفقیت ساخته شد!",
    "This email is already registered. Please login or use a different email.":
      "این ایمیل قبلاً ثبت شده است. لطفاً وارد شوید یا از ایمیل دیگری استفاده کنید.",
    "Email and password are required": "ایمیل و رمز عبور الزامی است",
    "Password must be at least 6 characters":
      "رمز عبور باید حداقل ۶ کاراکتر باشد",
    "Error connecting to server": "خطا در اتصال به سرور",
    "Error connecting to server. Please try again.":
      "خطا در اتصال به سرور. لطفاً دوباره تلاش کنید.",
    "Error during registration": "خطا هنگام ثبت‌نام",
    "Login successful": "ورود موفق",
    "Invalid email or password": "ایمیل یا رمز عبور نادرست",
    "Email and password required": "ایمیل و رمز عبور الزامی است",

    // Page titles
    "Shahrzad Restaurant - Menu": "رستوران شهرزاد - منو",
    "Contact": "تماس",
    "Login / Sign Up - Shahrzad Restaurant": "ورود / ثبت‌نام - رستوران شهرزاد",
    "favorites": "علاقه‌مندی‌ها",
  };

  const HERO_FA_HTML =
    "طعم اصیل و واقعی. <br /> فضایی گرم و دلنشین.";

  function getLang() {
    return localStorage.getItem(STORAGE_KEY) === "fa" ? "fa" : "en";
  }

  // Global translation helper used by other scripts for dynamic strings.
  window.t = function (text, vars) {
    let out = text;
    if (getLang() === "fa" && FA[text]) {
      out = FA[text];
    }
    if (vars) {
      Object.keys(vars).forEach((k) => {
        out = out.replace("{" + k + "}", vars[k]);
      });
    }
    return out;
  };

  function injectAssets() {
    const font = document.createElement("link");
    font.rel = "stylesheet";
    font.href =
      "https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css";
    document.head.appendChild(font);

    const style = document.createElement("style");
    style.textContent = `
      [dir="rtl"] body,
      body.rtl { font-family: "Vazirmatn", Tahoma, sans-serif; }
      [dir="rtl"] .nav-links { padding-right: 0; }
      [dir="rtl"] .tags { direction: rtl; }
      [dir="rtl"] .menu-item .choice { direction: rtl; }
      [dir="rtl"] .feature-card,
      [dir="rtl"] .about-card,
      [dir="rtl"] .contact-card,
      [dir="rtl"] .review-card { text-align: right; }
    `;
    document.head.appendChild(style);
  }

  function injectSwitcher() {
    const container = document.querySelector(".auth-links");
    if (!container || container.querySelector(".lang-switch")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lang-switch";
    btn.textContent = getLang() === "fa" ? "English" : "فارسی";
    btn.addEventListener("click", function () {
      const next = getLang() === "fa" ? "en" : "fa";
      localStorage.setItem(STORAGE_KEY, next);
      location.reload();
    });
    container.appendChild(btn);
  }

  function translatePage() {
    const lang = getLang();

    const textSelectors = [
      ".nav-brand",
      ".nav-links a",
      ".auth-link",
      ".hero h1",
      ".hero h2",
      ".hero-eyebrow",
      ".hero-btn",
      ".btn",
      ".feature-card h3",
      ".feature-card p",
      ".reviews-header h2",
      ".reviews-header p",
      ".review-text",
      ".review-name",
      ".review-meta",
      ".page-header h1",
      ".page-header p",
      ".contact-box h2",
      ".footer-tagline",
      ".footer-copy",
      ".menu-item h3",
      ".menu-item .tag",
      ".menu-item label",
      ".menu-item .choice option",
      ".add-to-cart",
      ".favorites-display h2",
      ".menu-section-title",
      ".menu-subsection-title",
      ".favorites-container h1",
      ".about-card p",
      ".stat-label",
      ".stat-number",
      ".contact-card .label",
      ".contact-link span",
      ".icon-text span",
      ".tab-btn",
      ".auth-form h2",
      ".auth-form button[type='submit']",
    ].join(",");

    document.querySelectorAll(textSelectors).forEach((el) => {
      if (el.dataset.i18nEn === undefined) el.dataset.i18nEn = el.textContent;
      const original = el.dataset.i18nEn;
      const key = original.trim().replace(/\s+/g, " ");
      if (lang === "fa" && FA[key]) {
        el.textContent = FA[key];
      } else {
        el.textContent = original;
      }
    });

    document.querySelectorAll("input[placeholder]").forEach((el) => {
      if (el.dataset.i18nPh === undefined)
        el.dataset.i18nPh = el.getAttribute("placeholder");
      const original = el.dataset.i18nPh;
      const key = original.trim().replace(/\s+/g, " ");
      el.setAttribute(
        "placeholder",
        lang === "fa" && FA[key] ? FA[key] : original
      );
    });

    const heroP = document.querySelector(".hero p");
    if (heroP) {
      if (heroP.dataset.i18nHtml === undefined)
        heroP.dataset.i18nHtml = heroP.innerHTML;
      heroP.innerHTML = lang === "fa" ? HERO_FA_HTML : heroP.dataset.i18nHtml;
    }

    if (document.documentElement.dataset.i18nTitle === undefined)
      document.documentElement.dataset.i18nTitle = document.title;
    const title0 = document.documentElement.dataset.i18nTitle.trim();
    document.title =
      lang === "fa" && FA[title0]
        ? FA[title0]
        : document.documentElement.dataset.i18nTitle;

    document.documentElement.lang = lang === "fa" ? "fa" : "en";
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.body.classList.toggle("rtl", lang === "fa");

    if (typeof window.initMenuPrices === "function") {
      window.initMenuPrices();
    }
  }

  injectAssets();
  document.addEventListener("DOMContentLoaded", function () {
    injectSwitcher();
    translatePage();
  });
})();
