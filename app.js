/* ============================================================
   Js/index.js
   Core app state, product data store, and initialization
   ============================================================ */

const SwiftKart = {
  state: {
    products: {},
    cart: [],
    wishlist: [],
    recentlyViewed: [],
    notifications: [
      { id: 1, text: "Your order #SK1042 has been shipped!", read: false },
      { id: 2, text: "Flash Sale starts in 1 hour. Don't miss out!", read: false },
      { id: 3, text: "20% off coupon added to your account.", read: false }
    ],
    currentSlide: 0
  },
  config: {
    currency: "₹",
    taxRate: 0.05,
    freeDeliveryThreshold: 499
  }
};

const PRODUCT_IMAGE_PLACEHOLDER = "Images/product-placeholder.jpg";

function generateProduct(id, name, category, price, originalPrice, rating, reviews, image) {
  return {
    id,
    name,
    category,
    price,
    originalPrice: originalPrice || price,
    discount: originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0,
    rating: rating || 4.0,
    reviews: reviews || 0,
    image: image || PRODUCT_IMAGE_PLACEHOLDER,
    inStock: true
  };
}

const PRODUCT_CATALOG = {
  "trending-products": [
    generateProduct("t1", "Wireless Bluetooth Earbuds Pro", "electronics", 1499, 2999, 4.3, 2140, "Images/products/earbuds.jpg"),
    generateProduct("t2", "Men's Slim Fit Casual Shirt", "fashion", 799, 1499, 4.1, 850, "Images/products/shirt.jpg"),
    generateProduct("t3", "Stainless Steel Water Bottle 1L", "home-essentials", 349, 599, 4.5, 1320, "Images/products/bottle.jpg"),
    generateProduct("t4", "Herbal Face Wash 150ml", "beauty", 199, 349, 4.2, 670, "Images/products/facewash.jpg"),
    generateProduct("t5", "Smart Fitness Band", "electronics", 1999, 3499, 4.0, 990, "Images/products/fitband.jpg"),
    generateProduct("t6", "Organic Basmati Rice 5kg", "groceries", 549, 649, 4.6, 430, "Images/products/rice.jpg")
  ],
  "deals-of-the-day": [
    generateProduct("d1", "43-inch 4K Smart LED TV", "electronics", 22999, 34999, 4.4, 3200, "Images/products/tv.jpg"),
    generateProduct("d2", "Women's Ethnic Kurti Set", "fashion", 899, 1999, 4.2, 540, "Images/products/kurti.jpg"),
    generateProduct("d3", "Non-Stick Cookware Set 5pc", "kitchen", 1299, 2499, 4.3, 780, "Images/products/cookware.jpg"),
    generateProduct("d4", "Bluetooth Party Speaker", "electronics", 2499, 4999, 4.1, 1100, "Images/products/speaker.jpg")
  ],
  "featured-products": [
    generateProduct("f1", "Running Shoes for Men", "sports", 1799, 2999, 4.3, 2020, "Images/products/shoes.jpg"),
    generateProduct("f2", "Leather Wallet for Men", "fashion", 499, 999, 4.0, 410, "Images/products/wallet.jpg"),
    generateProduct("f3", "Air Fryer 4L", "kitchen", 3499, 5999, 4.5, 1560, "Images/products/airfryer.jpg"),
    generateProduct("f4", "Kids Building Blocks Set", "toys", 599, 999, 4.4, 320, "Images/products/blocks.jpg")
  ],
  "best-sellers": [
    generateProduct("b1", "Cotton Bedsheet with Pillow Covers", "home-essentials", 699, 1299, 4.3, 1890, "Images/products/bedsheet.jpg"),
    generateProduct("b2", "Whey Protein Powder 1kg", "groceries", 1899, 2599, 4.5, 2650, "Images/products/protein.jpg"),
    generateProduct("b3", "Wireless Mouse", "accessories", 349, 699, 4.2, 980, "Images/products/mouse.jpg"),
    generateProduct("b4", "Anti-Aging Face Serum", "beauty", 649, 999, 4.1, 720, "Images/products/serum.jpg")
  ],
  "new-arrivals": [
    generateProduct("n1", "Smartwatch Series X", "electronics", 3999, 5999, 4.2, 210, "Images/products/smartwatch.jpg"),
    generateProduct("n2", "Denim Jacket Unisex", "fashion", 1499, 2499, 4.0, 95, "Images/products/jacket.jpg"),
    generateProduct("n3", "Ceramic Dinner Set 18pc", "kitchen", 1999, 2999, 4.3, 140, "Images/products/dinnerset.jpg"),
    generateProduct("n4", "Robot Vacuum Cleaner", "smart-home", 8999, 12999, 4.1, 60, "Images/products/robotvacuum.jpg")
  ],
  "recommended-for-you": [
    generateProduct("r1", "Yoga Mat with Carry Bag", "sports", 499, 899, 4.4, 640, "Images/products/yogamat.jpg"),
    generateProduct("r2", "Noise Cancelling Headphones", "electronics", 2999, 4999, 4.3, 1290, "Images/products/headphones.jpg"),
    generateProduct("r3", "Organic Green Tea 100 Bags", "groceries", 299, 449, 4.5, 780, "Images/products/greentea.jpg"),
    generateProduct("r4", "Backpack for Travel 40L", "fashion", 1299, 2199, 4.2, 560, "Images/products/backpack.jpg")
  ],
  "recently-viewed": [
    generateProduct("v1", "Sunglasses UV Protected", "fashion", 599, 1199, 4.1, 340, "Images/products/sunglasses.jpg"),
    generateProduct("v2", "Electric Kettle 1.8L", "kitchen", 899, 1499, 4.3, 690, "Images/products/kettle.jpg"),
    generateProduct("v3", "Moisturizing Body Lotion", "beauty", 249, 399, 4.2, 510, "Images/products/lotion.jpg"),
    generateProduct("v4", "Gaming Keyboard RGB", "gaming", 1799, 2999, 4.4, 430, "Images/products/keyboard.jpg")
  ],
  "top-rated": [
    generateProduct("tr1", "Premium Coffee Beans 500g", "groceries", 549, 799, 4.8, 2200, "Images/products/coffee.jpg"),
    generateProduct("tr2", "Leather Office Chair", "furniture", 6999, 9999, 4.7, 340, "Images/products/chair.jpg"),
    generateProduct("tr3", "Kids Story Books Set of 10", "books", 799, 1299, 4.9, 610, "Images/products/storybooks.jpg"),
    generateProduct("tr4", "Anti-Pollution Face Mask Pack", "pharmacy", 199, 349, 4.6, 890, "Images/products/facemask.jpg")
  ],
  "electronics": [
    generateProduct("e1", "5G Smartphone 128GB", "electronics", 14999, 19999, 4.3, 4200, "Images/products/smartphone.jpg"),
    generateProduct("e2", "Laptop Cooling Pad", "electronics", 899, 1499, 4.0, 320, "Images/products/coolingpad.jpg"),
    generateProduct("e3", "Portable Power Bank 20000mAh", "electronics", 1299, 1999, 4.4, 1780, "Images/products/powerbank.jpg"),
    generateProduct("e4", "Home Theater System 5.1", "electronics", 7999, 12999, 4.2, 450, "Images/products/hometheater.jpg")
  ],
  "groceries": [
    generateProduct("g1", "Fresh Fruits Combo Pack", "groceries", 399, 549, 4.5, 340, "Images/products/fruits.jpg"),
    generateProduct("g2", "Whole Wheat Atta 10kg", "groceries", 449, 549, 4.6, 920, "Images/products/atta.jpg"),
    generateProduct("g3", "Cooking Oil 5L", "groceries", 799, 949, 4.3, 610, "Images/products/oil.jpg"),
    generateProduct("g4", "Assorted Spices Combo Pack", "groceries", 349, 499, 4.4, 280, "Images/products/spices.jpg")
  ],
  "fashion": [
    generateProduct("fa1", "Women's Floral Maxi Dress", "fashion", 999, 1999, 4.2, 430, "Images/products/maxidress.jpg"),
    generateProduct("fa2", "Men's Formal Trousers", "fashion", 899, 1499, 4.1, 380, "Images/products/trousers.jpg"),
    generateProduct("fa3", "Kids Cotton T-Shirt Pack of 3", "fashion", 499, 899, 4.3, 260, "Images/products/kidstshirt.jpg"),
    generateProduct("fa4", "Casual Sneakers Unisex", "fashion", 1599, 2599, 4.2, 720, "Images/products/sneakers.jpg")
  ],
  "beauty": [
    generateProduct("be1", "Matte Lipstick Combo Pack", "beauty", 449, 799, 4.3, 610, "Images/products/lipstick.jpg"),
    generateProduct("be2", "Hair Growth Serum", "beauty", 599, 999, 4.1, 340, "Images/products/hairserum.jpg"),
    generateProduct("be3", "Sunscreen SPF 50", "beauty", 349, 549, 4.5, 890, "Images/products/sunscreen.jpg"),
    generateProduct("be4", "Perfume for Men 100ml", "beauty", 899, 1499, 4.2, 470, "Images/products/perfume.jpg")
  ],
  "home-essentials": [
    generateProduct("h1", "LED Study Lamp", "home-essentials", 499, 899, 4.3, 340, "Images/products/lamp.jpg"),
    generateProduct("h2", "Storage Organizer Box Set", "home-essentials", 699, 1199, 4.2, 260, "Images/products/organizer.jpg"),
    generateProduct("h3", "Wall Clock Modern Design", "home-essentials", 599, 999, 4.4, 190, "Images/products/wallclock.jpg"),
    generateProduct("h4", "Curtains Set of 2", "home-essentials", 799, 1299, 4.1, 220, "Images/products/curtains.jpg")
  ],
  "kitchen": [
    generateProduct("k1", "Blender and Mixer Grinder", "kitchen", 2499, 3999, 4.4, 980, "Images/products/blender.jpg"),
    generateProduct("k2", "Stainless Steel Lunch Box", "kitchen", 349, 599, 4.3, 540, "Images/products/lunchbox.jpg"),
    generateProduct("k3", "Non-Stick Frying Pan", "kitchen", 599, 999, 4.2, 430, "Images/products/pan.jpg"),
    generateProduct("k4", "Induction Cooktop", "kitchen", 1799, 2799, 4.1, 620, "Images/products/inductioncooktop.jpg")
  ],
  "mobiles": [
    generateProduct("m1", "Budget Smartphone 64GB", "mobiles", 8999, 11999, 4.0, 1230, "Images/products/budgetphone.jpg"),
    generateProduct("m2", "Flagship Smartphone 256GB", "mobiles", 49999, 59999, 4.5, 890, "Images/products/flagshipphone.jpg"),
    generateProduct("m3", "Mobile Phone Cover Combo", "mobiles", 199, 399, 4.2, 320, "Images/products/phonecover.jpg"),
    generateProduct("m4", "Fast Charging Adapter 65W", "mobiles", 599, 999, 4.3, 780, "Images/products/charger.jpg")
  ],
  "laptops": [
    generateProduct("l1", "15.6-inch Business Laptop", "laptops", 42999, 54999, 4.3, 620, "Images/products/businesslaptop.jpg"),
    generateProduct("l2", "Gaming Laptop RTX Series", "laptops", 79999, 94999, 4.5, 340, "Images/products/gaminglaptop.jpg"),
    generateProduct("l3", "Laptop Bag Water Resistant", "laptops", 899, 1499, 4.2, 410, "Images/products/laptopbag.jpg"),
    generateProduct("l4", "Wireless Laptop Mouse", "laptops", 449, 699, 4.1, 560, "Images/products/laptopmouse.jpg")
  ],
  "accessories": [
    generateProduct("ac1", "Phone Charging Cable Pack of 2", "accessories", 299, 499, 4.2, 670, "Images/products/cable.jpg"),
    generateProduct("ac2", "Laptop Stand Adjustable", "accessories", 799, 1299, 4.3, 340, "Images/products/laptopstand.jpg"),
    generateProduct("ac3", "Bluetooth Car Adapter", "accessories", 499, 899, 4.1, 290, "Images/products/caradapter.jpg"),
    generateProduct("ac4", "USB Hub 4-Port", "accessories", 399, 699, 4.0, 210, "Images/products/usbhub.jpg")
  ],
  "gaming": [
    generateProduct("ga1", "Gaming Console Controller", "gaming", 2999, 4499, 4.4, 560, "Images/products/controller.jpg"),
    generateProduct("ga2", "Gaming Chair Ergonomic", "gaming", 8999, 12999, 4.3, 230, "Images/products/gamingchair.jpg"),
    generateProduct("ga3", "Gaming Headset with Mic", "gaming", 1499, 2499, 4.2, 780, "Images/products/gamingheadset.jpg"),
    generateProduct("ga4", "Gaming Mouse Pad XL", "gaming", 399, 699, 4.1, 340, "Images/products/mousepad.jpg")
  ],
  "smart-home": [
    generateProduct("sh1", "Smart LED Bulb WiFi", "smart-home", 399, 699, 4.2, 890, "Images/products/smartbulb.jpg"),
    generateProduct("sh2", "Smart Video Doorbell", "smart-home", 2999, 4499, 4.3, 340, "Images/products/doorbell.jpg"),
    generateProduct("sh3", "Smart Plug WiFi Enabled", "smart-home", 599, 999, 4.1, 420, "Images/products/smartplug.jpg"),
    generateProduct("sh4", "Home Security Camera", "smart-home", 1999, 3499, 4.4, 610, "Images/products/camera.jpg")
  ],
  "books": [
    generateProduct("bk1", "The Art of Self-Discipline", "books", 299, 499, 4.6, 780, "Images/products/book1.jpg"),
    generateProduct("bk2", "Mystery Thriller Novel", "books", 349, 599, 4.4, 430, "Images/products/book2.jpg"),
    generateProduct("bk3", "Children's Picture Book Set", "books", 499, 799, 4.7, 340, "Images/products/book3.jpg"),
    generateProduct("bk4", "Business Strategy Guide", "books", 449, 699, 4.3, 260, "Images/products/book4.jpg")
  ],
  "toys": [
    generateProduct("to1", "Remote Control Car", "toys", 999, 1799, 4.3, 340, "Images/products/rccar.jpg"),
    generateProduct("to2", "Educational Puzzle Set", "toys", 499, 899, 4.5, 420, "Images/products/puzzle.jpg"),
    generateProduct("to3", "Soft Plush Teddy Bear", "toys", 399, 699, 4.6, 560, "Images/products/teddy.jpg"),
    generateProduct("to4", "Action Figure Set", "toys", 699, 1199, 4.2, 290, "Images/products/actionfigure.jpg")
  ],
  "sports": [
    generateProduct("sp1", "Cricket Bat Kashmir Willow", "sports", 899, 1499, 4.3, 340, "Images/products/cricketbat.jpg"),
    generateProduct("sp2", "Football Size 5", "sports", 599, 999, 4.4, 430, "Images/products/football.jpg"),
    generateProduct("sp3", "Adjustable Dumbbell Set", "sports", 1999, 2999, 4.2, 280, "Images/products/dumbbells.jpg"),
    generateProduct("sp4", "Badminton Racket Pair", "sports", 799, 1299, 4.1, 320, "Images/products/racket.jpg")
  ],
  "pet-care": [
    generateProduct("pc1", "Dog Food 3kg Pack", "pet-care", 699, 999, 4.4, 340, "Images/products/dogfood.jpg"),
    generateProduct("pc2", "Cat Litter Box", "pet-care", 599, 899, 4.2, 210, "Images/products/litterbox.jpg"),
    generateProduct("pc3", "Pet Grooming Kit", "pet-care", 449, 799, 4.3, 190, "Images/products/petgrooming.jpg"),
    generateProduct("pc4", "Dog Chew Toy Pack", "pet-care", 299, 499, 4.5, 260, "Images/products/dogtoy.jpg")
  ],
  "baby-care": [
    generateProduct("bc1", "Baby Diapers Pack of 50", "baby-care", 599, 899, 4.5, 780, "Images/products/diapers.jpg"),
    generateProduct("bc2", "Baby Feeding Bottle Set", "baby-care", 399, 699, 4.4, 340, "Images/products/feedingbottle.jpg"),
    generateProduct("bc3", "Baby Lotion and Powder Combo", "baby-care", 349, 599, 4.3, 290, "Images/products/babylotion.jpg"),
    generateProduct("bc4", "Baby Stroller", "baby-care", 4999, 7999, 4.2, 160, "Images/products/stroller.jpg")
  ],
  "pharmacy": [
    generateProduct("ph1", "Multivitamin Tablets 60ct", "pharmacy", 349, 549, 4.4, 620, "Images/products/vitamins.jpg"),
    generateProduct("ph2", "Digital Thermometer", "pharmacy", 249, 399, 4.3, 340, "Images/products/thermometer.jpg"),
    generateProduct("ph3", "First Aid Kit Box", "pharmacy", 499, 799, 4.5, 280, "Images/products/firstaid.jpg"),
    generateProduct("ph4", "Hand Sanitizer Pack of 3", "pharmacy", 199, 349, 4.2, 430, "Images/products/sanitizer.jpg")
  ]
};

function flattenCatalog() {
  const flat = {};
  Object.keys(PRODUCT_CATALOG).forEach((section) => {
    PRODUCT_CATALOG[section].forEach((product) => {
      flat[product.id] = product;
    });
  });
  return flat;
}

function formatPrice(amount) {
  return SwiftKart.config.currency + Number(amount).toLocaleString("en-IN");
}

function buildStars(rating) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  let html = "";
  for (let i = 0; i < full; i++) html += '<i class="fa-solid fa-star"></i>';
  if (half) html += '<i class="fa-solid fa-star-half-stroke"></i>';
  for (let i = full + (half ? 1 : 0); i < 5; i++) html += '<i class="fa-regular fa-star"></i>';
  return html;
}

function showToast(message, type) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast toast-" + (type || "info");
  const icon = type === "success" ? "fa-circle-check" : type === "error" ? "fa-circle-xmark" : "fa-circle-info";
  toast.innerHTML = '<i class="fa-solid ' + icon + '"></i><span>' + message + "</span>";
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("toast-visible"));
  setTimeout(() => {
    toast.classList.remove("toast-visible");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function showLoadingSpinner(show) {
  const spinner = document.getElementById("loading-spinner");
  if (!spinner) return;
  spinner.hidden = !show;
}

function showOverlay(show) {
  const overlay = document.getElementById("overlay");
  if (!overlay) return;
  overlay.hidden = !show;
  if (show) {
    overlay.onclick = closeAllOverlaysAndPanels;
  }
}

function closeAllOverlaysAndPanels() {
  const sidebar = document.getElementById("sidebar");
  const modal = document.getElementById("product-modal");
  if (sidebar) {
    sidebar.classList.remove("sidebar-open");
    sidebar.setAttribute("aria-hidden", "true");
  }
  if (modal) modal.hidden = true;
  showOverlay(false);
  const suggestionBox = document.getElementById("suggestion-box");
  if (suggestionBox) suggestionBox.hidden = true;
}

function initNotifications() {
  const countEl = document.getElementById("notification-count");
  const btn = document.getElementById("notification-btn");
  if (!btn) return;
  const unread = SwiftKart.state.notifications.filter((n) => !n.read).length;
  if (countEl) countEl.textContent = unread;
  btn.addEventListener("click", () => {
    SwiftKart.state.notifications.forEach((n) => (n.read = true));
    if (countEl) countEl.textContent = "0";
    const list = SwiftKart.state.notifications.map((n) => "• " + n.text).join("\n");
    showToast("You have " + SwiftKart.state.notifications.length + " notifications", "info");
  });
}

function initCountdownTimer() {
  let totalSeconds = 5 * 3600 + 42 * 60 + 18;
  const hoursEl = document.getElementById("timer-hours");
  const minutesEl = document.getElementById("timer-minutes");
  const secondsEl = document.getElementById("timer-seconds");
  if (!hoursEl || !minutesEl || !secondsEl) return;

  function pad(num) {
    return String(num).padStart(2, "0");
  }

  function tick() {
    if (totalSeconds <= 0) {
      totalSeconds = 6 * 3600;
    } else {
      totalSeconds--;
    }
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    hoursEl.textContent = pad(h);
    minutesEl.textContent = pad(m);
    secondsEl.textContent = pad(s);
  }

  setInterval(tick, 1000);
}

function initNewsletterForm() {
  const form = document.getElementById("newsletter-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const emailInput = document.getElementById("newsletter-email");
    const email = emailInput ? emailInput.value.trim() : "";
    if (!email) {
      showToast("Please enter a valid email address", "error");
      return;
    }
    showToast("Subscribed successfully! Check your inbox for confirmation.", "success");
    form.reset();
  });
}

function initCouponCopyButtons() {
  document.querySelectorAll(".copy-coupon-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".coupon-card");
      const code = card ? card.querySelector(".coupon-code").textContent : "";
      if (navigator.clipboard && code) {
        navigator.clipboard
          .writeText(code)
          .then(() => showToast("Coupon code " + code + " copied!", "success"))
          .catch(() => showToast("Unable to copy code", "error"));
      } else {
        showToast("Coupon code: " + code, "info");
      }
    });
  });
}

function initBackToTop() {
  const btn = document.getElementById("back-to-top-btn");
  const floatingBtn = document.getElementById("scroll-to-top-btn");
  function scrollTop(e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (btn) btn.addEventListener("click", scrollTop);
  if (floatingBtn) {
    floatingBtn.addEventListener("click", scrollTop);
    window.addEventListener("scroll", () => {
      floatingBtn.hidden = window.scrollY < 400;
    });
  }
}

function initFloatingButtons() {
  const aiBtn = document.getElementById("ai-btn");
  const liveChatBtn = document.getElementById("live-chat-btn");
  if (aiBtn) {
    aiBtn.addEventListener("click", () => {
      showToast("SwiftKart AI Assistant is ready to help you!", "info");
    });
  }
  if (liveChatBtn) {
    liveChatBtn.addEventListener("click", () => {
      showToast("Connecting you to a live support agent...", "info");
    });
  }
}

function initLanguageCountrySelectors() {
  const langSelect = document.getElementById("language-select");
  const countrySelect = document.getElementById("country-select");
  if (langSelect) {
    langSelect.addEventListener("change", () => {
      showToast("Language changed to " + langSelect.options[langSelect.selectedIndex].text, "success");
    });
  }
  if (countrySelect) {
    countrySelect.addEventListener("change", () => {
      showToast("Country changed to " + countrySelect.options[countrySelect.selectedIndex].text, "success");
    });
  }
}

function initBottomNavActiveState() {
  const navItems = document.querySelectorAll(".bottom-nav-item");
  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      navItems.forEach((i) => i.classList.remove("active"));
      item.classList.add("active");
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  SwiftKart.state.products = flattenCatalog();
  showLoadingSpinner(true);

  setTimeout(() => {
    if (typeof renderAllProductSections === "function") {
      renderAllProductSections();
    }
    showLoadingSpinner(false);
  }, 600);

  initNotifications();
  initCountdownTimer();
  initNewsletterForm();
  initCouponCopyButtons();
  initBackToTop();
  initFloatingButtons();
  initLanguageCountrySelectors();
  initBottomNavActiveState();

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      showToast("You have been logged out successfully", "success");
    });
  }

  const modalCloseBtn = document.getElementById("modal-close-btn");
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeAllOverlaysAndPanels);
  }
});


/* ============================================================
   Js/product.js
   Product card rendering, product grids, modal details
   ============================================================ */

const PRODUCT_SECTION_IDS = [
  "trending-products",
  "deals-of-the-day",
  "featured-products",
  "best-sellers",
  "new-arrivals",
  "recommended-for-you",
  "recently-viewed",
  "top-rated",
  "electronics",
  "groceries",
  "fashion",
  "beauty",
  "home-essentials",
  "kitchen",
  "mobiles",
  "laptops",
  "accessories",
  "gaming",
  "smart-home",
  "books",
  "toys",
  "sports",
  "pet-care",
  "baby-care",
  "pharmacy"
];

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.setAttribute("data-product-id", product.id);

  const isWishlisted = SwiftKart.state.wishlist.includes(product.id);

  card.innerHTML =
    '<div class="product-card-image-wrap">' +
    (product.discount > 0 ? '<span class="discount-badge">' + product.discount + "% OFF</span>" : "") +
    '<button class="wishlist-toggle-btn' +
    (isWishlisted ? " active" : "") +
    '" aria-label="Add to wishlist" data-id="' +
    product.id +
    '"><i class="fa-' +
    (isWishlisted ? "solid" : "regular") +
    ' fa-heart"></i></button>' +
    '<img src="' +
    product.image +
    '" alt="' +
    product.name +
    '" class="product-card-img" loading="lazy">' +
    "</div>" +
    '<div class="product-card-body">' +
    '<h3 class="product-card-title">' +
    product.name +
    "</h3>" +
    '<div class="product-card-rating">' +
    '<span class="stars">' +
    buildStars(product.rating) +
    "</span>" +
    '<span class="review-count">(' +
    product.reviews +
    ")</span>" +
    "</div>" +
    '<div class="product-card-price">' +
    '<span class="current-price">' +
    formatPrice(product.price) +
    "</span>" +
    (product.originalPrice > product.price
      ? '<span class="original-price">' + formatPrice(product.originalPrice) + "</span>"
      : "") +
    "</div>" +
    '<button class="add-to-cart-btn" data-id="' +
    product.id +
    '"><i class="fa-solid fa-cart-plus"></i> Add to Cart</button>' +
    "</div>";

  card.querySelector(".product-card-img").addEventListener("click", () => openProductModal(product.id));
  card.querySelector(".product-card-title").addEventListener("click", () => openProductModal(product.id));

  card.querySelector(".wishlist-toggle-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  });

  card.querySelector(".add-to-cart-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    addToCart(product.id, 1);
  });

  return card;
}

function renderProductSection(sectionId) {
  const grid = document.getElementById(sectionId + "-grid");
  if (!grid) return;
  const products = PRODUCT_CATALOG[sectionId];
  if (!products || !products.length) return;

  grid.innerHTML = "";
  products.forEach((product) => {
    grid.appendChild(createProductCard(product));
  });
}

function renderAllProductSections() {
  PRODUCT_SECTION_IDS.forEach((sectionId) => renderProductSection(sectionId));
}

function openProductModal(productId) {
  const product = SwiftKart.state.products[productId];
  if (!product) return;

  addToRecentlyViewed(productId);

  const modal = document.getElementById("product-modal");
  const modalBody = document.getElementById("modal-body");
  if (!modal || !modalBody) return;

  const isWishlisted = SwiftKart.state.wishlist.includes(product.id);

  modalBody.innerHTML =
    '<div class="modal-product-layout">' +
    '<img src="' +
    product.image +
    '" alt="' +
    product.name +
    '" class="modal-product-img">' +
    '<div class="modal-product-info">' +
    '<h2 id="modal-title">' +
    product.name +
    "</h2>" +
    '<div class="product-card-rating">' +
    '<span class="stars">' +
    buildStars(product.rating) +
    "</span>" +
    '<span class="review-count">(' +
    product.reviews +
    " reviews)</span>" +
    "</div>" +
    '<div class="modal-product-price">' +
    '<span class="current-price">' +
    formatPrice(product.price) +
    "</span>" +
    (product.originalPrice > product.price
      ? '<span class="original-price">' + formatPrice(product.originalPrice) + "</span><span class=\"discount-badge\">" + product.discount + "% OFF</span>"
      : "") +
    "</div>" +
    '<p class="modal-product-category">Category: ' +
    product.category +
    "</p>" +
    '<p class="modal-product-availability"><i class="fa-solid fa-circle-check"></i> In Stock</p>' +
    '<div class="modal-quantity-selector">' +
    '<label for="modal-qty-input">Quantity:</label>' +
    '<button id="modal-qty-decrease" aria-label="Decrease quantity">-</button>' +
    '<input type="number" id="modal-qty-input" value="1" min="1" max="10" aria-label="Quantity">' +
    '<button id="modal-qty-increase" aria-label="Increase quantity">+</button>' +
    "</div>" +
    '<div class="modal-action-buttons">' +
    '<button id="modal-add-to-cart-btn" class="add-to-cart-btn"><i class="fa-solid fa-cart-plus"></i> Add to Cart</button>' +
    '<button id="modal-wishlist-btn" class="wishlist-toggle-btn' +
    (isWishlisted ? " active" : "") +
    '"><i class="fa-' +
    (isWishlisted ? "solid" : "regular") +
    ' fa-heart"></i> Wishlist</button>' +
    "</div>" +
    "</div>" +
    "</div>";

  modal.hidden = false;
  showOverlay(true);

  const qtyInput = document.getElementById("modal-qty-input");
  document.getElementById("modal-qty-decrease").addEventListener("click", () => {
    qtyInput.value = Math.max(1, parseInt(qtyInput.value, 10) - 1);
  });
  document.getElementById("modal-qty-increase").addEventListener("click", () => {
    qtyInput.value = Math.min(10, parseInt(qtyInput.value, 10) + 1);
  });
  document.getElementById("modal-add-to-cart-btn").addEventListener("click", () => {
    addToCart(product.id, parseInt(qtyInput.value, 10) || 1);
    closeAllOverlaysAndPanels();
  });
  document.getElementById("modal-wishlist-btn").addEventListener("click", () => {
    toggleWishlist(product.id);
    closeAllOverlaysAndPanels();
  });
}

function addToRecentlyViewed(productId) {
  const list = SwiftKart.state.recentlyViewed;
  const existingIndex = list.indexOf(productId);
  if (existingIndex !== -1) list.splice(existingIndex, 1);
  list.unshift(productId);
  if (list.length > 8) list.pop();
  updateRecentlyViewedSection();
}

function updateRecentlyViewedSection() {
  const grid = document.getElementById("recently-viewed-grid");
  if (!grid) return;
  const ids = SwiftKart.state.recentlyViewed;
  if (!ids.length) return;

  grid.innerHTML = "";
  ids.forEach((id) => {
    const product = SwiftKart.state.products[id];
    if (product) grid.appendChild(createProductCard(product));
  });
}

function toggleWishlist(productId) {
  const wishlist = SwiftKart.state.wishlist;
  const index = wishlist.indexOf(productId);
  const product = SwiftKart.state.products[productId];
  if (!product) return;

  if (index === -1) {
    wishlist.push(productId);
    showToast(product.name + " added to wishlist", "success");
  } else {
    wishlist.splice(index, 1);
    showToast(product.name + " removed from wishlist", "info");
  }

  updateWishlistCount();
  refreshProductCardWishlistIcons(productId);
}

function refreshProductCardWishlistIcons(productId) {
  document.querySelectorAll('.product-card[data-product-id="' + productId + '"] .wishlist-toggle-btn').forEach((btn) => {
    const isActive = SwiftKart.state.wishlist.includes(productId);
    btn.classList.toggle("active", isActive);
    const icon = btn.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-solid", isActive);
      icon.classList.toggle("fa-regular", !isActive);
    }
  });
}

function updateWishlistCount() {
  const countEl = document.getElementById("wishlist-count");
  if (countEl) countEl.textContent = SwiftKart.state.wishlist.length;
}


/* ============================================================
   Js/cart.js
   Cart management: add, remove, update quantity, totals
   ============================================================ */

function addToCart(productId, quantity) {
  const product = SwiftKart.state.products[productId];
  if (!product) return;

  const existingItem = SwiftKart.state.cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.quantity += quantity || 1;
  } else {
    SwiftKart.state.cart.push({
      id: productId,
      quantity: quantity || 1
    });
  }

  updateCartCount();
  showToast(product.name + " added to cart", "success");
}

function removeFromCart(productId) {
  const cart = SwiftKart.state.cart;
  const index = cart.findIndex((item) => item.id === productId);
  if (index === -1) return;

  const product = SwiftKart.state.products[productId];
  cart.splice(index, 1);
  updateCartCount();
  if (product) showToast(product.name + " removed from cart", "info");
}

function updateCartItemQuantity(productId, quantity) {
  const item = SwiftKart.state.cart.find((i) => i.id === productId);
  if (!item) return;

  if (quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  item.quantity = quantity;
  updateCartCount();
}

function getCartTotalItems() {
  return SwiftKart.state.cart.reduce((total, item) => total + item.quantity, 0);
}

function getCartSubtotal() {
  return SwiftKart.state.cart.reduce((total, item) => {
    const product = SwiftKart.state.products[item.id];
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
}

function getCartTax() {
  return Math.round(getCartSubtotal() * SwiftKart.config.taxRate);
}

function getDeliveryCharge() {
  const subtotal = getCartSubtotal();
  return subtotal >= SwiftKart.config.freeDeliveryThreshold || subtotal === 0 ? 0 : 49;
}

function getCartGrandTotal() {
  return getCartSubtotal() + getCartTax() + getDeliveryCharge();
}

function updateCartCount() {
  const countEl = document.getElementById("cart-count");
  if (countEl) countEl.textContent = getCartTotalItems();
}

function clearCart() {
  SwiftKart.state.cart = [];
  updateCartCount();
  showToast("Cart has been cleared", "info");
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  updateWishlistCount();

  const cartBtn = document.getElementById("cart-btn");
  if (cartBtn) {
    cartBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const totalItems = getCartTotalItems();
      if (totalItems === 0) {
        showToast("Your cart is empty. Start shopping now!", "info");
      } else {
        showToast(
          totalItems + " item(s) in cart · Subtotal: " + formatPrice(getCartSubtotal()),
          "info"
        );
      }
    });
  }

  const wishlistBtn = document.getElementById("wishlist-btn");
  if (wishlistBtn) {
    wishlistBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const count = SwiftKart.state.wishlist.length;
      showToast(
        count === 0 ? "Your wishlist is empty" : count + " item(s) in your wishlist",
        "info"
      );
    });
  }
});


/* ============================================================
   Js/search.js
   Search bar, autosuggestions, category filter, submit search
   ============================================================ */

const SEARCH_HISTORY_KEY_LIMIT = 5;
let searchHistory = ["smartphones", "running shoes", "face wash"];

function getAllProductNames() {
  return Object.values(SwiftKart.state.products || {}).map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category
  }));
}

function filterSuggestions(query) {
  if (!query || query.trim().length === 0) return [];
  const lowerQuery = query.toLowerCase();
  const products = getAllProductNames();
  return products
    .filter((p) => p.name.toLowerCase().includes(lowerQuery) || p.category.toLowerCase().includes(lowerQuery))
    .slice(0, 6);
}

function renderSuggestions(query) {
  const suggestionBox = document.getElementById("suggestion-box");
  const suggestionList = document.getElementById("suggestion-list");
  if (!suggestionBox || !suggestionList) return;

  if (!query || query.trim().length === 0) {
    renderSearchHistorySuggestions();
    return;
  }

  const matches = filterSuggestions(query);

  if (matches.length === 0) {
    suggestionList.innerHTML = '<li class="suggestion-item no-result">No products found for "' + escapeHtml(query) + '"</li>';
    suggestionBox.hidden = false;
    return;
  }

  suggestionList.innerHTML = "";
  matches.forEach((match) => {
    const li = document.createElement("li");
    li.className = "suggestion-item";
    li.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> ' + escapeHtml(match.name);
    li.addEventListener("click", () => {
      const searchInput = document.getElementById("search-input");
      if (searchInput) searchInput.value = match.name;
      performSearch(match.name);
    });
    suggestionList.appendChild(li);
  });
  suggestionBox.hidden = false;
}

function renderSearchHistorySuggestions() {
  const suggestionBox = document.getElementById("suggestion-box");
  const suggestionList = document.getElementById("suggestion-list");
  if (!suggestionBox || !suggestionList) return;

  if (searchHistory.length === 0) {
    suggestionBox.hidden = true;
    return;
  }

  suggestionList.innerHTML = "";
  searchHistory.forEach((term) => {
    const li = document.createElement("li");
    li.className = "suggestion-item";
    li.innerHTML = '<i class="fa-solid fa-clock-rotate-left"></i> ' + escapeHtml(term);
    li.addEventListener("click", () => {
      const searchInput = document.getElementById("search-input");
      if (searchInput) searchInput.value = term;
      performSearch(term);
    });
    suggestionList.appendChild(li);
  });
  suggestionBox.hidden = false;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function addToSearchHistory(term) {
  if (!term || term.trim().length === 0) return;
  const trimmed = term.trim();
  const existingIndex = searchHistory.indexOf(trimmed);
  if (existingIndex !== -1) searchHistory.splice(existingIndex, 1);
  searchHistory.unshift(trimmed);
  if (searchHistory.length > SEARCH_HISTORY_KEY_LIMIT) searchHistory.pop();
}

function performSearch(query) {
  if (!query || query.trim().length === 0) {
    showToast("Please enter a search term", "error");
    return;
  }

  addToSearchHistory(query);
  const suggestionBox = document.getElementById("suggestion-box");
  if (suggestionBox) suggestionBox.hidden = true;

  const lowerQuery = query.toLowerCase();
  const allProducts = Object.values(SwiftKart.state.products || {});
  const results = allProducts.filter(
    (p) => p.name.toLowerCase().includes(lowerQuery) || p.category.toLowerCase().includes(lowerQuery)
  );

  if (results.length === 0) {
    showToast('No results found for "' + query + '"', "error");
    return;
  }

  showToast(results.length + ' result(s) found for "' + query + '"', "success");

  const firstMatch = results[0];
  const categorySection = document.getElementById(firstMatch.category);
  if (categorySection) {
    categorySection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const suggestionBox = document.getElementById("suggestion-box");

  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      performSearch(searchInput ? searchInput.value : "");
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      renderSuggestions(e.target.value);
    });

    searchInput.addEventListener("focus", (e) => {
      renderSuggestions(e.target.value);
    });

    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (suggestionBox) suggestionBox.hidden = true;
        searchInput.blur();
      }
    });
  }

  document.addEventListener("click", (e) => {
    const searchBarContainer = e.target.closest(".search-bar-container");
    if (!searchBarContainer && suggestionBox) {
      suggestionBox.hidden = true;
    }
  });
});


/* ============================================================
   Js/sidebar.js
   Sidebar open/close, hamburger menu, profile dropdown
   ============================================================ */

function openSidebar() {
  const sidebar = document.getElementById("sidebar");
  const hamburgerBtn = document.getElementById("hamburger-btn");
  if (!sidebar) return;
  sidebar.classList.add("sidebar-open");
  sidebar.setAttribute("aria-hidden", "false");
  if (hamburgerBtn) hamburgerBtn.setAttribute("aria-expanded", "true");
  showOverlay(true);
}

function closeSidebar() {
  const sidebar = document.getElementById("sidebar");
  const hamburgerBtn = document.getElementById("hamburger-btn");
  if (!sidebar) return;
  sidebar.classList.remove("sidebar-open");
  sidebar.setAttribute("aria-hidden", "true");
  if (hamburgerBtn) hamburgerBtn.setAttribute("aria-expanded", "false");
  showOverlay(false);
}

function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");
  if (!sidebar) return;
  if (sidebar.classList.contains("sidebar-open")) {
    closeSidebar();
  } else {
    openSidebar();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
  const sidebar = document.getElementById("sidebar");

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener("click", toggleSidebar);
  }

  if (sidebarCloseBtn) {
    sidebarCloseBtn.addEventListener("click", closeSidebar);
  }

  if (sidebar) {
    sidebar.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        closeSidebar();
      });
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeSidebar();
    }
  });

  const profileBtn = document.getElementById("profile-btn");
  if (profileBtn) {
    profileBtn.addEventListener("click", () => {
      const expanded = profileBtn.getAttribute("aria-expanded") === "true";
      profileBtn.setAttribute("aria-expanded", String(!expanded));
      showToast(expanded ? "Profile menu closed" : "Welcome back! View your profile from the sidebar.", "info");
    });
  }
});


/* ============================================================
   Js/slider.js
   Hero carousel: auto-slide, dots navigation, prev/next buttons
   ============================================================ */

let heroSlideInterval = null;
const HERO_SLIDE_DURATION = 5000;

function goToSlide(index) {
  const slides = document.querySelectorAll(".hero-slide");
  const dots = document.querySelectorAll(".hero-dot");
  if (!slides.length) return;

  const totalSlides = slides.length;
  const newIndex = (index + totalSlides) % totalSlides;

  slides.forEach((slide) => slide.classList.remove("active"));
  dots.forEach((dot) => {
    dot.classList.remove("active");
    dot.setAttribute("aria-selected", "false");
  });

  slides[newIndex].classList.add("active");
  if (dots[newIndex]) {
    dots[newIndex].classList.add("active");
    dots[newIndex].setAttribute("aria-selected", "true");
  }

  SwiftKart.state.currentSlide = newIndex;
}

function nextSlide() {
  goToSlide(SwiftKart.state.currentSlide + 1);
}

function prevSlide() {
  goToSlide(SwiftKart.state.currentSlide - 1);
}

function startHeroAutoSlide() {
  stopHeroAutoSlide();
  heroSlideInterval = setInterval(nextSlide, HERO_SLIDE_DURATION);
}

function stopHeroAutoSlide() {
  if (heroSlideInterval) {
    clearInterval(heroSlideInterval);
    heroSlideInterval = null;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const heroSlider = document.getElementById("hero-slider");
  const prevBtn = document.getElementById("hero-prev");
  const nextBtn = document.getElementById("hero-next");
  const dots = document.querySelectorAll(".hero-dot");

  if (!heroSlider) return;

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      prevSlide();
      startHeroAutoSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      nextSlide();
      startHeroAutoSlide();
    });
  }

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const index = parseInt(dot.getAttribute("data-dot"), 10);
      goToSlide(index);
      startHeroAutoSlide();
    });
  });

  heroSlider.addEventListener("mouseenter", stopHeroAutoSlide);
  heroSlider.addEventListener("mouseleave", startHeroAutoSlide);

  let touchStartX = 0;
  heroSlider.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true }
  );

  heroSlider.addEventListener(
    "touchend",
    (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          nextSlide();
        } else {
          prevSlide();
        }
        startHeroAutoSlide();
      }
    },
    { passive: true }
  );

  startHeroAutoSlide();
});


/* ============================================================
   Js/app.js
   Global app bootstrap: header shrink on scroll, misc UX wiring
   ============================================================ */

function initHeaderScrollEffect() {
  const header = document.getElementById("site-header");
  if (!header) return;
  let lastScrollY = window.scrollY;

  window.addEventListener("scroll", () => {
    const currentScrollY = window.scrollY;
    if (currentScrollY > 80) {
      header.classList.add("header-scrolled");
    } else {
      header.classList.remove("header-scrolled");
    }
    lastScrollY = currentScrollY;
  });
}

function initSmoothAnchorScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function initLazyImageErrorFallback() {
  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", function handleError() {
      this.removeEventListener("error", handleError);
      this.src = PRODUCT_IMAGE_PLACEHOLDER;
    });
  });
}

function initModalOutsideClickClose() {
  const modal = document.getElementById("product-modal");
  if (!modal) return;
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeAllOverlaysAndPanels();
    }
  });
}

function initFAQAccordionBehavior() {
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        faqItems.forEach((otherItem) => {
          if (otherItem !== item) otherItem.open = false;
        });
      }
    });
  });
}

function initAppDownloadButtons() {
  document.querySelectorAll(".app-store-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      showToast("Redirecting to app store...", "info");
    });
  });
}

window.addEventListener("load", () => {
  initHeaderScrollEffect();
  initSmoothAnchorScrolling();
  initLazyImageErrorFallback();
  initModalOutsideClickClose();
  initFAQAccordionBehavior();
  initAppDownloadButtons();
});

window.addEventListener("error", (e) => {
  console.error("SwiftKart runtime error:", e.message);
});