/* ==========================================================
   PRIVACY-FIRST AI — ROLE-BASED BUYER / SELLER WORKSPACE
   Frontend prototype. Product, order and finance values are
   sample data; platform search links open public search pages.
========================================================== */

const STORAGE_KEY = "privacyFirstAiRoleDemo_v2";
const APP_PREFERENCES_KEY = "privacyFirstAI_appPreferences_v1";
const shopHeroSlides = [
  "assets/marketplaces/02_shopping_cart.png",
  "assets/marketplaces/C%E1%BA%B7p%20%C4%91%C3%B4i%20mua%20s%E1%BA%AFm%20r%E1%BB%B1c%20r%E1%BB%A1%20s%E1%BA%AFc%20h%E1%BB%93ng.png",
  "assets/marketplaces/04_shopping_products.png",
  "assets/marketplaces/03_friends_shopping.png"
];
let shopHeroSlideIndex = 0;
let shopHeroCarouselTimer = null;

function showShopHeroSlide(index) {
  const nextIndex = ((index % shopHeroSlides.length) + shopHeroSlides.length) % shopHeroSlides.length;
  if (nextIndex === shopHeroSlideIndex) return;
  const slides = [...document.querySelectorAll("[data-shop-hero-image]")];
  shopHeroSlideIndex = nextIndex;
  slides.forEach((image, imageIndex) => {
    image.classList.toggle("active", imageIndex === shopHeroSlideIndex);
    image.classList.remove("leaving");
    image.setAttribute("aria-hidden", String(imageIndex !== shopHeroSlideIndex));
  });
  document.querySelectorAll("[data-shop-hero-slide]").forEach((dot, dotIndex) => {
    const active = dotIndex === shopHeroSlideIndex;
    dot.classList.toggle("active", active);
    dot.setAttribute("aria-pressed", String(active));
  });
}

function syncShopHeroCarousel() {
  if (shopHeroCarouselTimer) {
    window.clearInterval(shopHeroCarouselTimer);
    shopHeroCarouselTimer = null;
  }
  if (state.page !== "shop") return;
  shopHeroCarouselTimer = window.setInterval(() => {
    if (state.page !== "shop" || !document.querySelector(".shop-hero-image")) {
      window.clearInterval(shopHeroCarouselTimer);
      shopHeroCarouselTimer = null;
      return;
    }
    showShopHeroSlide(shopHeroSlideIndex + 1);
  }, 5000);
}

function inventoryDateDaysAgo(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

function inventoryDaysSince(dateValue) {
  if (!dateValue) return null;
  const parsed = new Date(`${dateValue}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return Math.max(0, Math.floor((today - parsed) / 86400000));
}

function readGlobalPreferences() {
  try { return JSON.parse(localStorage.getItem(APP_PREFERENCES_KEY) || "{}") || {}; }
  catch { return {}; }
}

const defaultState = {
  role: "buyer",
  preferences: { language: "vi", interfaceScale: 100, theme: "light", hideBalances: false },
  page: "overview",
  buyer: {
    balance: 18640000,
    monthlySpend: 4260000,
    previousPeriodSpend: 4541500,
    monthlyBudget: 7000000,
    transactions: [
      { id: 1, name: "Thanh toán siêu thị", category: "Ăn uống & sinh hoạt", amount: 485000, date: "Hôm nay · 09:42" },
      { id: 2, name: "Hoàn tiền đơn hàng", category: "Hoàn tiền", amount: -89000, date: "Hôm qua · 14:20" },
      { id: 3, name: "Cà phê & ăn uống", category: "Ăn uống", amount: 125000, date: "25/11/2026 · 16:30" },
      { id: 4, name: "Mua đồ gia dụng", category: "Mua sắm", amount: 320000, date: "24/11/2026 · 11:06" }
    ],
    orders: [],
    weeklyDailySpend: [220000, 245000, 215000, 235000, 250000, 225000, 210000],
    flaggedTransactions: []
  },
  seller: {
    monthlyRevenue: 28450000,
    costOfGoods: 15600000,
    operatingCosts: 2200000,
    ordersPending: 12,
    inventoryPeriod: 30,
    products: [
      { id: 101, name: "Tai nghe AirBeat Lite", category: "Thiết bị âm thanh", costPrice: 290000, salePrice: 459000, qtyImported: 100, qtySold: 82, stock: 18, salesByPeriod: { 30: 16, 60: 35, 90: 60 }, lastRestockedAt: inventoryDateDaysAgo(12), lastSoldAt: inventoryDateDaysAgo(4), lowStockThreshold: 8, sku: "AUD-001", note: "Bluetooth · Pin 24 giờ" },
      { id: 102, name: "Chuột không dây M350", category: "Phụ kiện máy tính", costPrice: 165000, salePrice: 289000, qtyImported: 120, qtySold: 88, stock: 32, salesByPeriod: { 30: 8, 60: 18, 90: 35 }, lastRestockedAt: inventoryDateDaysAgo(65), lastSoldAt: inventoryDateDaysAgo(14), lowStockThreshold: 8, sku: "ACC-002", note: "Silent click · 2.4 GHz" },
      { id: 103, name: "Bàn phím mini K68", category: "Phụ kiện máy tính", costPrice: 325000, salePrice: 499000, qtyImported: 70, qtySold: 63, stock: 7, salesByPeriod: { 30: 24, 60: 42, 90: 55 }, lastRestockedAt: inventoryDateDaysAgo(8), lastSoldAt: inventoryDateDaysAgo(1), lowStockThreshold: 8, sku: "ACC-003", note: "Layout 68 phím · LED" },
      { id: 104, name: "Loa Bluetooth Go", category: "Thiết bị âm thanh", costPrice: 245000, salePrice: 379000, qtyImported: 50, qtySold: 38, stock: 12, salesByPeriod: { 30: 2, 60: 6, 90: 20 }, lastRestockedAt: inventoryDateDaysAgo(50), lastSoldAt: inventoryDateDaysAgo(35), lowStockThreshold: 8, sku: "AUD-004", note: "Chống nước · Âm thanh 360°" }
    ],
    orders: [
      { id: "DH-1028", customer: "Khách hàng demo", items: "Tai nghe AirBeat Lite × 1", total: 459000, status: "Chờ xử lý", date: "Hôm nay · 09:42" },
      { id: "DH-1027", customer: "Lê Thị C", items: "Chuột M350 × 2", total: 578000, status: "Đang giao", date: "Hôm nay · 08:15" },
      { id: "DH-1026", customer: "Phạm Quốc D", items: "Loa Bluetooth Go × 1", total: 379000, status: "Hoàn tất", date: "Hôm qua · 16:30" }
    ],
    marketInsights: {
      period: "30 ngày gần nhất",
      categories: [
        { name: "Điện tử & phụ kiện", orders: 86, share: 34, change: 22, note: "Nhu cầu nổi bật trong bộ dữ liệu minh họa" },
        { name: "Gia dụng thông minh", orders: 61, share: 24, change: 14, note: "Có tín hiệu tăng vừa phải" },
        { name: "Chăm sóc cá nhân", orders: 43, share: 17, change: 5, note: "Nhu cầu tương đối ổn định" },
        { name: "Thời trang & phụ kiện", orders: 32, share: 13, change: -9, note: "Mức quan tâm giảm trong dữ liệu mẫu" },
        { name: "Học tập & văn phòng", orders: 29, share: 12, change: 2, note: "Ít biến động" }
      ],
      brands: [
        { name: "Xiaomi", category: "Điện tử & gia dụng", orders: 31, change: 19, signal: "Tăng" },
        { name: "Anker", category: "Phụ kiện sạc & âm thanh", orders: 24, change: 16, signal: "Tăng" },
        { name: "Logitech", category: "Phụ kiện máy tính", orders: 19, change: 8, signal: "Ổn định" },
        { name: "Lock&Lock", category: "Gia dụng", orders: 17, change: 5, signal: "Ổn định" },
        { name: "Baseus", category: "Phụ kiện công nghệ", orders: 14, change: -6, signal: "Giảm nhẹ" }
      ],
      recommendations: [
        { title: "Phụ kiện sạc nhanh USB-C", category: "Điện tử & phụ kiện", brand: "Anker / Baseus", action: "Thử nhập lô nhỏ", type: "test", reason: "Nhóm phụ kiện công nghệ có tỷ trọng đơn cao trong dữ liệu demo; nên thử số lượng nhỏ và đo tốc độ bán thực tế." },
        { title: "Thiết bị gia dụng mini", category: "Gia dụng thông minh", brand: "Xiaomi / Lock&Lock", action: "Phát triển tiếp", type: "grow", reason: "Nhóm gia dụng có tín hiệu tăng; có thể mở rộng các mẫu phù hợp với tệp khách hàng hiện tại." },
        { title: "Phụ kiện thời trang theo mùa", category: "Thời trang & phụ kiện", brand: "Nhiều thương hiệu", action: "Rà soát, cân nhắc tiếp tục bán", type: "review", reason: "Tỷ trọng và mức tăng trong dữ liệu mẫu thấp hơn nhóm khác; nên kiểm tra tồn kho và biên lợi nhuận trước khi nhập tiếp." }
      ]
    },
    insightMessages: [
      { from: "ai", text: "Chào bạn! Mình là Trợ lý phân tích thị trường. Mình có thể giúp bạn xem nhóm hàng đang được quan tâm, thương hiệu có tín hiệu tăng và mặt hàng nên thử nhập hoặc cân nhắc. Hiện nội dung đang dùng dữ liệu minh họa, chưa phải dữ liệu mua hàng thực tế của khách hàng." }
    ]
  },
  cart: [],
  savedVouchers: [],
  appliedVoucherId: "",
  notifications: [],
  paymentMethods: [],
  chatMessages: [
    { from: "ai", text: "Chào bạn! Mình có thể giúp tìm sản phẩm theo nhu cầu, mức giá và hình ảnh. Bạn đang muốn tìm món đồ nào?" }
  ],
  aiScanHistory: [],
  linkHistory: [],
  shoppingQuery: "tai nghe Bluetooth",
  shopQuery: "",
  shopCategory: "Tất cả",
  shopSort: "recommended",
  shopSavedIds: [],
  shopPlatform: "all",
  customMarketplaceProducts: [],
  editingProductId: null,
  showProductForm: false,
  pendingBuyerSpend: null
};

function normalizeInventoryProduct(product) {
  const currentStock = Math.max(0, Math.floor(Number(product.stock) || 0));
  const qtySold = Math.max(0, Math.floor(Number(product.qtySold) || 0));
  const qtyImported = Math.max(currentStock + qtySold, Math.floor(Number(product.qtyImported) || 0));
  const sales = product.salesByPeriod || {};
  return {
    ...product,
    qtyImported,
    qtySold,
    stock: Math.max(0, qtyImported - qtySold),
    salesByPeriod: {
      30: Math.max(0, Math.floor(Number(sales[30]) || 0)),
      60: Math.max(0, Math.floor(Number(sales[60]) || 0)),
      90: Math.max(0, Math.floor(Number(sales[90]) || 0))
    },
    lastRestockedAt: product.lastRestockedAt || inventoryDateDaysAgo(0),
    lastSoldAt: product.lastSoldAt || null,
    lowStockThreshold: Math.max(0, Math.floor(Number(product.lowStockThreshold ?? 8)))
  };
}

function loadState(storageKey = STORAGE_KEY) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    const globalPreferences = readGlobalPreferences();
    if (!saved) {
      const fresh = structuredClone(defaultState);
      fresh.preferences = { ...fresh.preferences, ...globalPreferences };
      return fresh;
    }
    return {
      ...structuredClone(defaultState),
      ...saved,
      preferences: { ...structuredClone(defaultState.preferences), ...(saved.preferences || {}), ...globalPreferences },
      buyer: { ...structuredClone(defaultState.buyer), ...(saved.buyer || {}) },
      seller: {
        ...structuredClone(defaultState.seller),
        ...(saved.seller || {}),
        orders: (Array.isArray(saved.seller?.orders) ? saved.seller.orders : structuredClone(defaultState.seller.orders))
          .map(order => order?.id === "DH-1028" ? { ...order, customer: "Khách hàng demo" } : order),
        inventoryPeriod: [30, 60, 90].includes(Number(saved.seller?.inventoryPeriod)) ? Number(saved.seller.inventoryPeriod) : 30,
        products: (Array.isArray(saved.seller?.products) ? saved.seller.products : structuredClone(defaultState.seller.products)).map(normalizeInventoryProduct)
      },
      cart: Array.isArray(saved.cart) ? saved.cart : [],
      savedVouchers: Array.isArray(saved.savedVouchers) ? saved.savedVouchers : [],
      appliedVoucherId: typeof saved.appliedVoucherId === "string" ? saved.appliedVoucherId : "",
      paymentMethods: Array.isArray(saved.paymentMethods) ? saved.paymentMethods : [],
      chatMessages: Array.isArray(saved.chatMessages) ? saved.chatMessages : structuredClone(defaultState.chatMessages),
      linkHistory: Array.isArray(saved.linkHistory) ? saved.linkHistory : [],
      shopSavedIds: Array.isArray(saved.shopSavedIds) ? saved.shopSavedIds : [],
      shopPlatform: typeof saved.shopPlatform === "string" ? saved.shopPlatform : "all",
      customMarketplaceProducts: Array.isArray(saved.customMarketplaceProducts) ? saved.customMarketplaceProducts : []
    };
  } catch {
    return structuredClone(defaultState);
  }
}

const authSession = { account: null, authenticated: false, mode: "login" };
let activeStateKey = STORAGE_KEY;
let state = loadState();
const hiddenBuyerStats = new Set();
const profileUiState = { profile: null, loading: false, loaded: false, loadedEmail: "", error: "", editing: false, privacyVisible: false };
window.profileUiState = profileUiState;
const financialDataHidden = () => Boolean(state.preferences?.hideBalances);
const money = value => financialDataHidden() ? "••••••" : new Intl.NumberFormat("vi-VN").format(Math.abs(Number(value) || 0)) + "₫";
const signedMoney = value => financialDataHidden() ? "••••••" : (value > 0 ? "+" : value < 0 ? "−" : "") + money(value);
const tr = (vietnamese, english) => state.preferences?.language === "en" ? english : vietnamese;
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const buyerTitles = { overview: "Tổng quan", shop: "Shop", shopping: "Trợ lý mua sắm AI", finance: "Tài chính cá nhân", orders: "Giỏ hàng & đơn mua", offers: "Ưu đãi & mã giảm giá", settings: "Cài đặt", account: "Tài khoản & bảo mật", profile: "Trang cá nhân" };
const sellerTitles = { overview: "Tổng quan cửa hàng", inventory: "Quản lý hàng hóa", orders: "Quản lý đơn hàng", finance: "Tài chính cửa hàng", insights: "Trợ lý phân tích thị trường", settings: "Cài đặt", account: "Tài khoản & bảo mật", profile: "Trang cá nhân" };
const titles = () => state.role === "buyer" ? buyerTitles : sellerTitles;

function saveState() {
  if (!authSession.authenticated) return;
  try { localStorage.setItem(activeStateKey, JSON.stringify(state)); }
  catch (error) { console.warn("Không thể lưu dữ liệu demo vào trình duyệt.", error); }
}

function heading(kicker, title, description, action = "") {
  return `<div class="page-heading"><div><div class="page-kicker">${kicker}</div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
}

function statSparkline(points = [], accent = "pink") {
  if (!points.length) return "";
  const low = Math.min(...points);
  const high = Math.max(...points);
  const span = high - low || 1;
  const coordinates = points.map((point, index) => {
    const x = points.length < 2 ? 50 : index * 100 / (points.length - 1);
    const y = 24 - ((point - low) / span) * 18;
    return [x.toFixed(1), y.toFixed(1)];
  });
  const line = coordinates.map(([x, y], index) => `${index ? "L" : "M"}${x},${y}`).join(" ");
  const area = `${line} L100,29 L0,29 Z`;
  const [lastX, lastY] = coordinates.at(-1);
  return `<svg class="stat-sparkline ${accent}" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path class="spark-area" d="${area}"/><path class="spark-line" d="${line}"/><circle cx="${lastX}" cy="${lastY}" r="2.5"/></svg>`;
}

function statIconMarkup(icon) {
  const iconPaths = {
    wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 9h16a2 2 0 0 1 2 2v4h-6a3 3 0 0 1 0-6h6M16 13h.01"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    bank: '<path d="m3 9 9-6 9 6M5 10h14M6 10v8m4-8v8m4-8v8m4-8v8M4 21h16M3 18h18"/>',
    trend: '<path d="M4 17 10 11l4 4 7-8"/><path d="M15 7h6v6"/>',
    coins: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v5c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 11v5c0 1.7 3.6 3 8 3 1.4 0 2.7-.1 3.8-.4"/>',
    piggy: '<path d="M4 12c0-3.6 3.3-6 8.2-6 3.5 0 6.1 1.5 7.1 4h2v5h-2.2a6.6 6.6 0 0 1-4 3.1V21h-3v-2.4h-3V21H6v-3.4A7.3 7.3 0 0 1 4 12Z"/><path d="M9 6V4h6v2M7 11h.01M18 8l2-2"/><circle cx="16" cy="11" r=".8"/>',
    shoppingBag: '<path d="M4 8h16l-1 12H5L4 8Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2M9 12h6"/>',
    dining: '<path d="M6 3v7m-3-7v4a3 3 0 0 0 6 0V3m-3 7v11M16 3v18m0-18c3 2 4 5 4 8h-4"/>',
    home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/>',
    plane: '<path d="m3 11 18-8-7 18-3-7-8-3Z"/><path d="m11 14 5-5"/>',
    dots: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    type: '<path d="M4 7V5h9v2M8.5 5v14M5.5 19h6M15 8h5M17.5 8v11M14.5 19h6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
    moon: '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.7 8.7 0 1 0 20.5 14.2Z"/>',
    wifi: '<path d="M3 9a14 14 0 0 1 18 0M6.5 12.5a9 9 0 0 1 11 0M10 16a3.5 3.5 0 0 1 4 0M12 20h.01"/>',
    sliders: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="7" cy="18" r="2" fill="currentColor"/>',
    settings: '<path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 13.5 1.1.8-1.5 2.6-1.3-.5a7.8 7.8 0 0 1-1.6.9l-.2 1.4h-3l-.3-1.4a7.8 7.8 0 0 1-1.6-.9l-1.3.5-1.5-2.6 1.1-.8a7.6 7.6 0 0 1 0-1.8l-1.1-.8 1.5-2.6 1.3.5a7.8 7.8 0 0 1 1.6-.9l.3-1.4h3l.2 1.4a7.8 7.8 0 0 1 1.6.9l1.3-.5 1.5 2.6-1.1.8a7.6 7.6 0 0 1 0 1.8Z"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
    shield: '<path d="M12 3 20 6v5c0 5-3.3 8-8 10-4.7-2-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.3 2.3 4.8-5"/>',
    orders: state.role === "buyer"
      ? '<path d="M2.5 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 2-1.6L21 8H6"/><path d="M7 11h12M7.7 14h10.7"/><circle cx="9.5" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>'
      : '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
    inventory: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9"/>',
    sparkle: '<path d="m12 3 1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8L12 3Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>'
  };
  const aliases = { "◉": "wallet", "−": "receipt", "◍": "bank", "◎": "bank", "↕": "trend", "↗": "trend", "◈": "coins", "◆": "coins", "▤": "orders", "▦": "inventory", "✳": "sparkle", "◷": "clock", "%": "percent" };
  const path = iconPaths[icon] || iconPaths[aliases[icon]];
  return path ? `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>` : icon;
}

function statCard(label, value, note, icon, tone = "", privacyKey = "", trend = [], accent = "pink") {
  const hidden = privacyKey && hiddenBuyerStats.has(privacyKey);
  const eyeIcon = hidden
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="m4 4 16 16"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const shownValue = hidden ? "••••••" : value;
  const shownNote = note;
  const privacyButton = privacyKey
    ? `<button class="stat-visibility" type="button" data-money-visibility="${privacyKey}" aria-label="${hidden ? "Hiện số liệu" : "Ẩn số liệu"}" aria-pressed="${Boolean(hidden)}" title="${hidden ? "Hiện số liệu" : "Ẩn số liệu"}">${eyeIcon}</button>`
    : "";
  const sparkline = hidden ? "" : statSparkline(trend, accent);
  return `<article class="stat-card stat-card-${accent}"><div class="stat-top"><span class="stat-icon">${statIconMarkup(icon)}</span><span class="stat-label">${label}</span></div><div class="stat-value-row"><div class="stat-value">${shownValue}</div>${privacyButton}</div><div class="stat-card-foot"><div class="stat-bottom ${tone}">${shownNote}</div>${sparkline}</div></article>`;
}

function navConfig() {
  const primary = state.role === "seller"
    ? [
        { group: "CỬA HÀNG", items: [
          ["overview", "Tổng quan", "⌂"],
          ["inventory", "Quản lý hàng hóa", "▦"],
          ["orders", "Quản lý đơn hàng", "▤"],
          ["finance", "Tài chính cửa hàng", "◷"]
        ] },
        { group: "TRỢ LÝ AI", items: [
          ["insights", "Phân tích thị trường", "✳", "AI"]
        ] }
      ]
    : [{ group: "KHÔNG GIAN CỦA BẠN", items: [
        ["overview", "Tổng quan", "⌂"],
        ["shop", "Shop", "▣", "MỚI"],
        ["shopping", "Trợ lý mua sắm AI", "✳", "AI"],
        ["finance", "Tài chính cá nhân", "◷"],
        ["orders", "Đơn mua", "▤"],
        ["offers", "Ưu đãi & mã giảm giá", "％"]
      ] }];
  primary.push({ group: "TÙY CHỈNH", items: [["settings", "Cài đặt", "⚙"]] });
  return primary;
}

function mobileTabbar() {
  const tabs = [
    ["overview", "⌂", tr("Tổng quan", "Home")],
    ["offers", "％", tr("Ưu đãi", "Offers")],
    ["shopping", "⌕", tr("An toàn", "Safety")],
    ["orders", "▤", tr("Đơn mua", "Orders")],
    ["profile", "◉", tr("Hồ sơ", "Profile")]
  ];
  return `<nav class="mobile-tabbar" aria-label="${tr("Điều hướng nhanh", "Quick navigation")}">${tabs.map(([page, icon, label]) => `<button type="button" class="mobile-tab ${state.page === page ? "active" : ""}" data-go="${page}" aria-current="${state.page === page ? "page" : "false"}"><span aria-hidden="true">${icon}</span><small>${label}</small></button>`).join("")}</nav>`;
}

function accountInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return (parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function updateAccountUi() {
  const account = authSession.account;
  if (!account) return;
  const initials = accountInitials("Tài khoản");
  const nameNode = document.getElementById("sidebarProfileName");
  const sidebarAvatar = document.getElementById("sidebarAvatar");
  const topAvatar = document.getElementById("accountMenuButton");
  const menuAvatar = document.getElementById("accountDropdownAvatar");
  if (nameNode) nameNode.textContent = "Tài khoản";
  if (sidebarAvatar) sidebarAvatar.textContent = initials;
  if (topAvatar) topAvatar.textContent = initials;
  if (menuAvatar) menuAvatar.textContent = initials;
  const menuName = document.getElementById("accountDropdownName");
  const menuEmail = document.getElementById("accountDropdownEmail");
  const menuRole = document.getElementById("accountDropdownRole");
  if (menuName) menuName.textContent = "Tài khoản";
  if (menuEmail) menuEmail.textContent = account.email;
  if (menuRole) menuRole.textContent = account.role === "seller" ? "Tài khoản người bán" : "Tài khoản người mua";
  const roleSelect = document.getElementById("roleSelect");
  if (roleSelect) {
    roleSelect.value = account.role;
    roleSelect.disabled = false;
    roleSelect.title = "Chọn giao diện người mua hoặc người bán cho tài khoản này.";
  }
}

function sidebarIcon(page) {
  const cartIcon = '<path d="M2.5 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 2-1.6L21 8H6"/><path d="M7 11h12M7.7 14h10.7"/><circle cx="9.5" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>';
  const icons = {
    overview: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    shop: '<path d="M4 9h16l-1 11H5L4 9Z"/><path d="M8 9a4 4 0 0 1 8 0M3 9h18"/>',
    shopping: '<path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
    finance: '<path d="M12 3v18M17 7.5c0-1.7-2.2-3-5-3S7 5.8 7 7.5s2.2 3 5 3 5 1.3 5 3-2.2 3-5 3-5-1.3-5-3"/>',
    cart: cartIcon,
    orders: state.role === "buyer" ? cartIcon : '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
    inventory: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9"/>',
    insights: '<path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/><path d="M17 6h3v3"/>',
    settings: '<path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7.3 7.3 0 0 0-1.63-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42L9.16 5.3c-.59.23-1.13.55-1.63.94l-2.39-.96a.5.5 0 0 0-.61.22L2.61 8.82a.5.5 0 0 0 .12.64l2.03 1.58a6 6 0 0 0 0 1.9l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .61.22l2.39-.96c.5.39 1.04.71 1.63.94l.36 2.54a.5.5 0 0 0 .5.42h3.84a.5.5 0 0 0 .5-.42l.36-2.54c.59-.23 1.13-.55 1.63-.94l2.39.96a.5.5 0 0 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58Z"/><circle cx="12" cy="12" r="3.5"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[page] || icons.overview}</svg>`;
}

function renderSidebar() {
  const host = document.getElementById("sidebarNavigation");
  host.innerHTML = navConfig().map(group => `
    <div class="nav-caption">${group.group}</div>
    <nav class="side-nav">
      ${group.items.map(([page, label, icon, tag]) => `
        <button class="nav-item ${state.page === page ? "active" : ""}" type="button" data-page="${page}">
          <span class="nav-icon ${state.role === "buyer" && page === "orders" ? "nav-icon-cart" : ""}">${sidebarIcon(page)}</span><span>${state.role === "buyer" && page === "orders" ? "Giỏ hàng" : label}</span>
          ${state.role === "buyer" && page === "orders" && cartItemCount() ? `<em class="nav-tag nav-cart-tag">${cartItemCount()}</em>` : tag ? `<em class="nav-tag">${tag}</em>` : ""}
        </button>
      `).join("")}
    </nav>
  `).join("");

  document.getElementById("workspaceSwitchIcon").innerHTML = sidebarIcon(state.role === "seller" ? "shop" : "shopping");
  document.getElementById("sidebarTipTitle").textContent = state.role === "seller" ? "Mẹo cho cửa hàng" : "Mua sắm an toàn";
  document.getElementById("sidebarTipText").textContent = state.role === "seller" ? "Rà soát tồn kho trước khi nhập hàng mới." : "Kiểm tra đường link và người bán trước khi thanh toán.";
  document.getElementById("workspaceTitle").textContent = state.role === "seller" ? "Không gian cửa hàng" : "Không gian cá nhân";
  document.getElementById("workspaceSubtitle").textContent = state.role === "seller" ? "Quản lý hoạt động kinh doanh" : "Trải nghiệm mua sắm an toàn";
  document.getElementById("sidebarStatusTitle").textContent = state.role === "seller" ? "Cửa hàng đang hoạt động" : "Bạn đang được bảo vệ";
  document.getElementById("sidebarStatusText").textContent = state.role === "seller" ? "Theo dõi hàng hóa và đơn bán" : "Luôn kiểm soát quyết định mua hàng";
  document.getElementById("profileRole").textContent = state.role === "seller" ? "Người bán" : "Người mua";
  document.getElementById("footerRole").textContent = state.role === "seller" ? "Không gian người bán" : "Không gian người mua";
  document.getElementById("roleSelect").value = state.role;
  document.getElementById("roleSelect").disabled = false;
  updateAccountUi();
}

function buyerTransactions(limit = 5) {
  const entries = state.buyer.transactions.slice(0, limit);
  if (!entries.length) return `<div class="empty-state">Chưa có giao dịch nào được ghi nhận.</div>`;
  return `<div class="simple-list">${entries.map(item => `
    <div class="list-row">
      <span class="list-icon ${item.amount < 0 ? "refund" : "spend"}">${item.amount < 0 ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7H4v3M4 10a8 8 0 1 1 1.8 7.5"/><path d="M4 7 8 11"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-1 12H5L4 8Z"/><path d="M8 8a4 4 0 0 1 8 0"/></svg>'}</span>
      <div class="list-main"><b>${esc(item.name)}</b><small>${esc(item.category)} · ${esc(item.date)}</small></div>
      <strong class="list-amount ${item.amount < 0 ? "positive" : "negative"}">${signedMoney(-item.amount)}</strong>
    </div>
  `).join("")}</div>`;
}

function buyerSpendingCategories() {
  const categories = [
    { name: "Ăn uống", share: 42, icon: "🍴", tone: "food" },
    { name: "Mua sắm", share: 26, icon: "🛍", tone: "shopping" },
    { name: "Di chuyển", share: 14, icon: "🚌", tone: "travel" },
    { name: "Khác", share: 18, icon: "•••", tone: "other" }
  ];
  return `<section class="panel spend-category-panel">
      <div class="panel-heading"><div><h2>Tổng chi tiêu theo danh mục</h2></div><span class="spending-period">Tháng này <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></span></div>
      <div class="spending-category-content">
        <div class="spending-donut" role="img" aria-label="Biểu đồ chi tiêu theo danh mục">
          <div class="spending-donut-center"><b>${money(state.buyer.monthlySpend)}</b><small>Tổng chi tiêu</small></div>
        </div>
        <div class="spending-category-list">
          ${categories.map(category => `<div class="spending-category-row"><span class="spending-category-icon ${category.tone}" aria-hidden="true">${category.icon}</span><span class="spending-category-name">${category.name}</span><strong>${category.share}%</strong></div>`).join("")}
        </div>
      </div>
    </section>`;
}

function buyerOverview() {
  const b = state.buyer;
  const remaining = Math.max(0, b.monthlyBudget - b.monthlySpend);
  const diff = b.monthlySpend - b.previousPeriodSpend;
  const percent = b.previousPeriodSpend ? Math.round(Math.abs(diff) / b.previousPeriodSpend * 1000) / 10 : 0;
  const diffText = diff <= 0
    ? `Giảm ${percent}% so với tháng trước`
    : `Tăng ${percent}% so với tháng trước`;
  const overviewMoneyCard = (key, label, value, note, icon, tone, decoration = "", canHide = false) => {
    const hidden = canHide && hiddenBuyerStats.has(key);
    const hiddenValue = hidden ? "••••••" : value;
    const eye = hidden
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7s-1.1 2.1-3.1 3.8M6.2 6.3C3.5 8.1 2 12 2 12s3.6 7 10 7a10.7 10.7 0 0 0 3-.4"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
    return `<article class="overview-money-card ${tone}"><div class="overview-money-head"><span class="overview-money-icon">${statIconMarkup(icon)}</span><span class="overview-money-label">${label}</span>${canHide ? `<button class="stat-visibility" type="button" data-money-visibility="${key}" aria-label="${hidden ? "Hiện số liệu" : "Ẩn số liệu"}" aria-pressed="${hidden}" title="${hidden ? "Hiện số liệu" : "Ẩn số liệu"}">${eye}</button>` : ""}</div><strong class="overview-money-value">${hiddenValue}</strong><div class="overview-money-note">${note}</div>${hidden ? "" : decoration}</article>`;
  };
  return `<section class="dashboard-hero buyer-hero-banner">
      <div class="dashboard-hero-copy">
        <span class="hero-kicker"><i></i> Chào bạn! <b aria-hidden="true">👋</b></span>
        <h1>Hôm nay bạn cần gì?</h1>
        <p>Theo dõi chi tiêu, quản lý tài chính và mua sắm an toàn,<br class="hero-desktop-break"> thông minh hơn cùng MHĐ.</p>
        <button class="hero-cta" type="button" data-go="shop"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.1 11.1a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg> Khám phá ngay <span aria-hidden="true">→</span></button>
      </div>
      <div class="dashboard-hero-art buyer-hero-image" aria-hidden="true">
        <img class="hero-illustration" src="assets/dashboard-shopping-hero.png" alt="">
      </div>
    </section>
    <div class="overview-money-grid buyer-stats">
      ${overviewMoneyCard("balance", "Tổng tiền đang có", money(b.balance), "Số dư tài khoản hiện tại", "coins", "green", '<svg class="overview-money-area" viewBox="0 0 130 42" aria-hidden="true"><path class="area-fill" d="M2 36C17 32 18 24 30 27S45 29 57 20 73 25 84 17 98 9 109 13 121 4 128 3V42H2Z"/><path class="area-line" d="M2 36C17 32 18 24 30 27S45 29 57 20 73 25 84 17 98 9 109 13 121 4 128 3"/></svg>', true)}
      ${overviewMoneyCard("monthlySpend", "Chi tiêu kỳ này", money(b.monthlySpend), `${diff <= 0 ? "↓" : "↑"} ${percent}% so với tháng trước`, "wallet", "red", '<span class="overview-money-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>', true)}
      ${overviewMoneyCard("remaining", "Số dư ngân sách còn lại", money(remaining), `${Math.min(100, Math.round(b.monthlySpend / Math.max(1, b.monthlyBudget) * 100))}% ngân sách đã sử dụng`, "piggy", "blue", `<span class="overview-money-ring"><b>${Math.min(100, Math.round(b.monthlySpend / Math.max(1, b.monthlyBudget) * 100))}%</b></span>`, true)}
      ${overviewMoneyCard("", "So với chu kỳ trước", `${diff <= 0 ? "Giảm" : "Tăng"} ${percent}%`, `${diff <= 0 ? "Bạn chi ít hơn" : "Bạn chi nhiều hơn"} ${money(Math.abs(diff))} so với tháng trước`, "trend", "purple", diff <= 0 ? '<span class="overview-change-chip is-down" aria-label="Chi tiêu đang giảm"><i>↓</i><b>Đang giảm</b></span>' : '<svg class="overview-change-chart is-up" viewBox="0 0 112 42" aria-label="Chi tiêu đang tăng"><path class="change-chart-fill" d="M2 37 18 30 32 33 49 20 63 26 78 13 92 16 108 3V42H2Z"/><path class="change-chart-line" d="m2 37 16-7 14 3 17-13 14 6 15-13 14 3 16-13"/></svg>')}
    </div>
    <div class="buyer-dashboard-grid">
      <div class="buyer-dashboard-primary">
        ${buyerSpendingCategories()}
        <section class="panel">
          <div class="panel-heading"><div><h2>Giao dịch gần đây</h2><p>Các khoản thu, chi mới nhất của bạn</p></div><button class="text-button" data-go="finance">Xem chi tiết →</button></div>
          ${buyerTransactions(4)}
        </section>
      </div>
      <section class="panel buyer-shortcuts">
        <div class="panel-heading"><div><h2>Bạn muốn làm gì?</h2><p>Truy cập nhanh các chức năng thường dùng</p></div></div>
        <button class="shortcut-row" data-go="shop"><span class="shortcut-icon pink">${sidebarIcon("shop")}</span><span><b>Khám phá Shop</b><small>Lướt xem sản phẩm từ nhiều cửa hàng</small></span><strong>→</strong></button>
        <button class="shortcut-row" data-go="shopping"><span class="shortcut-icon lilac">${sidebarIcon("shopping")}</span><span><b>Tìm sản phẩm bằng AI</b><small>Mô tả nhu cầu hoặc tìm bằng hình ảnh</small></span><strong>→</strong></button>
        <button class="shortcut-row" data-go="orders"><span class="shortcut-icon blue">${sidebarIcon("cart")}</span><span><b>Xem giỏ hàng</b><small>Kiểm tra sản phẩm bạn đã thêm</small></span><strong>→</strong></button>
        <button class="shortcut-row" data-go="shopping"><span class="shortcut-icon lilac">${sidebarIcon("shopping")}</span><span><b>Kiểm tra link trước khi mua</b><small>Rà soát dấu hiệu đáng ngờ trước khi thanh toán</small></span><strong>→</strong></button>
      </section>
    </div>`;
}
function buyerFinance() {
  const b = state.buyer;
  const remaining = Math.max(0, b.monthlyBudget - b.monthlySpend);
  const diff = b.monthlySpend - b.previousPeriodSpend;
  const ratio = Math.min(100, Math.round(b.monthlySpend / Math.max(1, b.monthlyBudget) * 100));
  const diffAmount = Math.abs(diff);
  const changePercent = b.previousPeriodSpend ? Math.round(diffAmount / b.previousPeriodSpend * 1000) / 10 : 0;
  const balanceHidden = hiddenBuyerStats.has("balance");
  const spendHidden = hiddenBuyerStats.has("monthlySpend");
  const eyeIcon = hidden => hidden
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7s-1.1 2.1-3.1 3.8M6.2 6.3C3.5 8.1 2 12 2 12s3.6 7 10 7a10.7 10.7 0 0 0 3-.4"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const visibilityButton = (key, hidden) => `<button class="finance-eye" type="button" data-money-visibility="${key}" aria-label="${hidden ? "Hiện số liệu" : "Ẩn số liệu"}" aria-pressed="${hidden}">${eyeIcon(hidden)}</button>`;
  const categories = [
    { name: "Mua sắm", icon: "shoppingBag", share: 32, previous: 26, tone: "pink" },
    { name: "Ăn uống", icon: "dining", share: 28, previous: 31, tone: "amber" },
    { name: "Sinh hoạt", icon: "home", share: 20, previous: 18, tone: "green" },
    { name: "Du lịch", icon: "plane", share: 12, previous: 17, tone: "blue" },
    { name: "Khác", icon: "dots", share: 8, previous: 8, tone: "purple" }
  ];
  const categoryMax = Math.max(...categories.flatMap(item => [item.share, item.previous]));
  const categoryBars = categories.map(item => {
    const currentHeight = Math.max(8, Math.round(item.share / categoryMax * 100));
    const previousHeight = Math.max(8, Math.round(item.previous / categoryMax * 100));
    return `<div class="finance-chart-column"><div class="finance-chart-bars"><i class="finance-chart-bar previous" style="--bar-height:${previousHeight}%"></i><i class="finance-chart-bar current" style="--bar-height:${currentHeight}%"></i></div><div class="finance-chart-category">${statIconMarkup(item.icon)}<span>${item.name}</span></div></div>`;
  }).join("");
  const categoryCards = categories.map(item => `<article class="finance-category-card ${item.tone}"><span class="finance-category-icon">${statIconMarkup(item.icon)}</span><div><b>${item.name}</b><strong>${item.share}%</strong></div></article>`).join("");
  const displayBalance = balanceHidden ? "••••••" : money(b.balance);
  const displaySpend = spendHidden ? "••••••" : money(b.monthlySpend);
  return `<section class="finance-hero">
      <div class="finance-hero-copy"><span class="finance-hero-kicker">TÀI CHÍNH CÁ NHÂN</span><h1>Tài chính của bạn <span aria-hidden="true">♡</span></h1><p>Các con số quan trọng trong chu kỳ tháng — nắm rõ dòng tiền của bạn.</p><span class="finance-cycle-pill">${statIconMarkup("clock")} Chu kỳ: Tháng hiện tại</span></div>
      <img class="finance-hero-image" src="assets/finance-wallet-growth.png" alt="V&#237; h&#7891;ng, &#273;&#7891;ng xu v&#224; bi&#7875;u &#273;&#7891; t&#259;ng tr&#432;&#7903;ng" loading="eager">
    </div>
    </section>
    <div class="finance-overview-stats">
      <article class="finance-metric-card coral"><div class="finance-metric-top"><span class="finance-metric-icon">${statIconMarkup("coins")}</span><span>Tổng tiền đang có</span>${visibilityButton("balance", balanceHidden)}</div><div class="finance-metric-value">${displayBalance}</div><div class="finance-metric-note">Số dư tài khoản hiện tại</div><svg class="finance-mini-area" viewBox="0 0 120 38" aria-hidden="true"><path class="area-fill" d="M2 32C15 29 20 22 31 25S46 28 57 18 72 24 82 16 97 8 106 12 114 5 118 3V38H2Z"/><path class="area-line" d="M2 32C15 29 20 22 31 25S46 28 57 18 72 24 82 16 97 8 106 12 114 5 118 3"/></svg></article>
      <article class="finance-metric-card lilac"><div class="finance-metric-top"><span class="finance-metric-icon">${statIconMarkup("wallet")}</span><span>Chi tiêu kỳ này</span>${visibilityButton("monthlySpend", spendHidden)}</div><div class="finance-metric-value">${displaySpend}</div><div class="finance-metric-note ${diff <= 0 ? "finance-positive" : "finance-warning"}">${diff <= 0 ? `↓ ${changePercent}% so với tháng trước` : `↑ ${changePercent}% so với tháng trước`}</div><div class="finance-mini-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div></article>
      <article class="finance-metric-card mint"><div class="finance-metric-top"><span class="finance-metric-icon">${statIconMarkup("piggy")}</span><span>Số dư ngân sách còn lại</span></div><div class="finance-metric-value">${money(remaining)}</div><div class="finance-metric-note finance-positive">${ratio}% ngân sách đã sử dụng</div><div class="finance-budget-ring" style="--finance-used:${ratio}%"><span>${ratio}%</span></div></article>
      <article class="finance-metric-card peach"><div class="finance-metric-top"><span class="finance-metric-icon">${statIconMarkup("trend")}</span><span>So với chu kỳ trước</span></div><div class="finance-metric-value finance-diff-value ${diff <= 0 ? "finance-positive" : "finance-warning"}">${diff <= 0 ? "Giảm" : "Tăng"} ${changePercent}%</div><div class="finance-metric-note">${diff <= 0 ? "Bạn chi ít hơn" : "Bạn chi nhiều hơn"} ${money(diffAmount)} so với tháng trước</div>${diff <= 0 ? '<span class="finance-change-chip" aria-label="Chi tiêu đang giảm"><i>↓</i><b>Chi tiêu giảm</b></span>' : '<svg class="finance-change-chart" viewBox="0 0 112 42" aria-label="Chi tiêu đang tăng"><path class="change-chart-fill" d="M2 37 18 30 32 33 49 20 63 26 78 13 92 16 108 3V42H2Z"/><path class="change-chart-line" d="m2 37 16-7 14 3 17-13 14 6 15-13 14 3 16-13"/></svg>'}</article>
    </div>
    <section class="panel finance-comparison-panel">
      <div class="finance-section-heading"><div class="finance-title-group"><span class="finance-title-icon pink">${statIconMarkup("receipt")}</span><div><h2>So sánh hai chu kỳ</h2><p>So sánh tổng chi tiêu tháng này với tháng trước</p></div></div><span class="finance-period-pill">Tháng này <span>⌄</span></span></div>
      <div class="finance-chart-legend"><span><i class="current-dot"></i>Tháng này</span><span><i class="previous-dot"></i>Tháng trước</span></div>
      <div class="finance-chart-layout"><div class="finance-chart" role="img" aria-label="Biểu đồ so sánh chi tiêu theo danh mục giữa tháng này và tháng trước">${categoryBars}</div><aside class="finance-plan-card"><div class="finance-plan-ring" style="--finance-used:${ratio}%"><div><b>${ratio}%</b></div></div><strong>Chi tiêu theo kế hoạch</strong><p>${ratio <= 80 ? "Tốt lắm! Bạn đang kiểm soát chi tiêu rất tốt" : "Bạn đã dùng phần lớn ngân sách tháng này"} <span aria-hidden="true">✦</span></p></aside></div>
      <div class="finance-chart-foot"><span>${statIconMarkup("shoppingBag")}Tổng tháng này</span><b>${money(b.monthlySpend)}</b><span>${statIconMarkup("clock")}Tháng trước</span><b>${money(b.previousPeriodSpend)}</b></div>
    </section>
    <section class="panel finance-category-panel"><div class="finance-section-heading"><div class="finance-title-group"><span class="finance-title-icon pink">${statIconMarkup("coins")}</span><div><h2>Danh mục chi tiêu</h2><p>Chi tiêu của bạn được phân bổ như thế nào?</p></div></div><span class="finance-detail-link">Theo dõi chi tiết <span aria-hidden="true">→</span></span></div><div class="finance-category-grid">${categoryCards}</div></section>
    <div class="finance-tools-grid">
      <section class="panel finance-budget-panel"><div class="finance-section-heading"><div class="finance-title-group"><span class="finance-title-icon mint">${statIconMarkup("piggy")}</span><div><h2>Ngân sách tháng</h2><p>Điều chỉnh hạn mức chi tiêu của bạn</p></div></div></div><div class="budget-summary finance-budget-summary"><div class="budget-summary-top"><span>Đã sử dụng</span><b>${money(b.monthlySpend)} / ${money(b.monthlyBudget)}</b></div><div class="progress-track"><i style="width:${ratio}%"></i></div><small>Còn lại ${money(remaining)} trong ngân sách bạn đặt.</small></div><form class="inline-form budget-form" id="buyerBudgetForm"><label for="buyerBudgetInput">Điều chỉnh ngân sách tháng</label><div><input id="buyerBudgetInput" data-money-input type="number" min="100000" step="100000" value="${b.monthlyBudget}" required><button class="button button-primary" type="submit">Lưu ngân sách</button></div></form></section>
      <section class="panel finance-transactions-panel"><div class="finance-section-heading"><div class="finance-title-group"><span class="finance-title-icon amber">${statIconMarkup("receipt")}</span><div><h2>Lịch sử thu chi</h2><p>Các khoản phát sinh gần đây</p></div></div><button class="text-button" type="button" data-go="overview">Về tổng quan →</button></div>${buyerTransactions(8)}</section>
    </div>
    <section class="panel spend-entry-panel finance-spend-entry"><div class="finance-section-heading"><div class="finance-title-group"><span class="finance-title-icon pink">${statIconMarkup("wallet")}</span><div><h2>Ghi nhận một khoản chi</h2><p>Đối chiếu khoản chi với ngân sách tháng của bạn</p></div></div><span class="status-pill">Theo dõi bất thường</span></div><form id="buyerSpendForm" class="spend-entry-form"><label>Nội dung<input id="buyerSpendName" required maxlength="80" placeholder="Ví dụ: Mua quần áo"></label><label>Số tiền (VNĐ)<input id="buyerSpendAmount" data-money-input type="number" min="1000" max="100000000" step="1000" required placeholder="Nhập số tiền"></label><button class="button button-primary" type="submit">Ghi nhận khoản chi</button></form><p class="muted-note">Đây là cơ chế mô phỏng trên dữ liệu demo, không kết nối ngân hàng hoặc tự động đọc giao dịch thật.</p></section>`;
}

const shopDemoCatalog = [
  { id: "sh-01", name: "Tai nghe Bluetooth AirBeat Lite", category: "Điện tử", shop: "Tech House Official", platform: "shopee", platformName: "Shopee", price: 389000, oldPrice: 529000, rating: 4.9, sold: "12,4k", icon: "🎧", theme: "audio", badge: "Bán chạy", query: "tai nghe bluetooth AirBeat Lite" },
  { id: "sh-02", name: "Balo laptop chống nước 15.6 inch", category: "Phụ kiện", shop: "Mây Backpack", platform: "tiktok", platformName: "TikTok Shop", price: 249000, oldPrice: 329000, rating: 4.8, sold: "5,2k", icon: "🎒", theme: "bag", badge: "Giá tốt", query: "balo laptop chống nước 15.6 inch" },
  { id: "sh-03", name: "Bình giữ nhiệt inox 500ml", category: "Gia dụng", shop: "Lazada · dữ liệu mẫu", platform: "lazada", platformName: "Lazada", price: 129000, oldPrice: 189000, rating: 4.9, sold: "8,1k", icon: "🥤", theme: "home", badge: "Mẫu · Lazada", query: "bình giữ nhiệt inox 500ml" },
  { id: "sh-04", name: "Chuột không dây Silent M350", category: "Điện tử", shop: "Góc Công Nghệ", platform: "tiki", platformName: "Tiki", price: 159000, oldPrice: 229000, rating: 4.8, sold: "3,6k", icon: "🖱️", theme: "tech", badge: "Chính hãng*", query: "chuột không dây silent M350" },
  { id: "sh-05", name: "Máy xay mini cầm tay", category: "Gia dụng", shop: "Bếp Nhỏ Official", platform: "shopee", platformName: "Shopee", price: 299000, oldPrice: 399000, rating: 4.7, sold: "2,8k", icon: "🥣", theme: "home", badge: "Ưu đãi", query: "máy xay mini cầm tay" },
  { id: "sh-06", name: "Áo khoác chống nắng unisex", category: "Thời trang", shop: "Daily Wear", platform: "tiktok", platformName: "TikTok Shop", price: 189000, oldPrice: 259000, rating: 4.8, sold: "9,7k", icon: "🧥", theme: "fashion", badge: "Hot trend", query: "áo khoác chống nắng unisex" },
  { id: "sh-07", name: "Củ sạc nhanh GaN 65W", category: "Điện tử", shop: "Lazada · dữ liệu mẫu", platform: "lazada", platformName: "Lazada", price: 219000, oldPrice: 319000, rating: 4.9, sold: "4,3k", icon: "🔌", theme: "tech", badge: "Mẫu · Lazada", query: "củ sạc nhanh GaN 65W" },
  { id: "sh-08", name: "Đèn học LED chống cận", category: "Học tập", shop: "Study Corner", platform: "tiki", platformName: "Tiki", price: 175000, oldPrice: 245000, rating: 4.8, sold: "1,9k", icon: "💡", theme: "study", badge: "Được quan tâm", query: "đèn học LED để bàn" },
  { id: "sh-09", name: "Túi tote canvas tối giản", category: "Thời trang", shop: "Mộc Accessories", platform: "shopee", platformName: "Shopee", price: 89000, oldPrice: 129000, rating: 4.9, sold: "7,5k", icon: "👜", theme: "fashion", badge: "Bán chạy", query: "túi tote canvas tối giản" },
  { id: "sh-10", name: "Giá đỡ laptop hợp kim nhôm", category: "Học tập", shop: "WorkSpace Lab", platform: "tiktok", platformName: "TikTok Shop", price: 149000, oldPrice: 219000, rating: 4.7, sold: "2,1k", icon: "💻", theme: "study", badge: "Thiết thực", query: "giá đỡ laptop hợp kim nhôm" },
  { id: "sh-11", name: "Bàn phím cơ mini 68 phím", category: "Điện tử", shop: "Lazada · dữ liệu mẫu", platform: "lazada", platformName: "Lazada", price: 599000, oldPrice: 749000, rating: 4.8, sold: "1,6k", icon: "⌨️", theme: "tech", badge: "Mẫu · Lazada", query: "bàn phím cơ mini 68 phím" },
  { id: "sh-12", name: "Hộp đựng đồ đa năng 3 tầng", category: "Gia dụng", shop: "Nhà Gọn Gàng", platform: "shopee", platformName: "Shopee", price: 115000, oldPrice: 159000, rating: 4.8, sold: "3,3k", icon: "🧺", theme: "home", badge: "Tiện ích", query: "hộp đựng đồ đa năng 3 tầng" }
];

let shopCatalog = [];
let shopCatalogUpdatedAt = "";
let shopCatalogSources = null;
let shopCatalogStatus = "idle";
let shopCatalogLoadPromise = null;
const shopPlatformNames = { shopee: "Shopee", tiktok: "TikTok Shop", lazada: "Lazada", tiki: "Tiki", internal: "Cửa hàng nội bộ" };
const shopCategories = ["Tất cả", "Đã lưu", "Cửa hàng nội bộ", "Điện tử", "Phụ kiện", "Gia dụng", "Thời trang", "Học tập"];
const shopPlatformFilters = [{ key: "all", label: "Tất cả" }, { key: "tiki", label: "Tiki" }, { key: "lazada", label: "Lazada" }, { key: "shopee", label: "Shopee" }, { key: "tiktok", label: "TikTok Shop" }, { key: "internal", label: "Cửa hàng nội bộ" }];

function safeHttpsUrl(value) {
  try { const url = new URL(String(value || ""), window.location.href); return url.protocol === "https:" ? url.href : ""; }
  catch { return ""; }
}

function safeMarketplaceProductUrl(value, platform) {
  const safe = safeHttpsUrl(value);
  if (!safe) return "";
  const host = new URL(safe).hostname.toLowerCase();
  const domains = { shopee: "shopee.vn", tiktok: "tiktok.com", lazada: "lazada.vn", tiki: "tiki.vn" };
  const domain = domains[platform];
  return domain && (host === domain || host.endsWith(`.${domain}`)) ? safe : "";
}

function normalizeMarketplaceProduct(product) {
  const platform = String(product?.platform || "").toLowerCase();
  const price = Number(product?.price);
  const productUrl = safeMarketplaceProductUrl(product?.productUrl, platform);
  if (!product?.id || !product?.name || !shopPlatformNames[platform] || !productUrl || !Number.isFinite(price) || price <= 0) return null;
  const sourceId = String(product.id);
  const externalId = sourceId.replace(new RegExp(`^${platform}-`, "i"), "");
  const oldPrice = Number(product.oldPrice);
  const rating = Number(product.rating);
  return {
    id: `market-${platform}-${sourceId}`, externalId, name: String(product.name).slice(0, 180),
    category: String(product.category || "Khác").slice(0, 60), shop: String(product.shop || "Cửa hàng trên sàn").slice(0, 100),
    platform, platformName: shopPlatformNames[platform], price,
    oldPrice: Number.isFinite(oldPrice) && oldPrice > price ? oldPrice : 0,
    rating: Number.isFinite(rating) && rating > 0 && rating <= 5 ? rating : null,
    sold: product.sold == null ? "" : String(product.sold).slice(0, 30),
    imageUrl: safeHttpsUrl(product.imageUrl), imageUrls: Array.isArray(product.imageUrls) ? product.imageUrls.map(safeHttpsUrl).filter(Boolean) : [],
    description: String(product.description || "").slice(0, 8000), productUrl, icon: "🛍️", theme: "marketplace",
    badge: String(product.badge || "Sản phẩm từ sàn").slice(0, 50), query: String(product.name), updatedAt: String(product.updatedAt || ""), marketplace: true
  };
}

function customMarketplaceCatalog() {
  return (Array.isArray(state.customMarketplaceProducts) ? state.customMarketplaceProducts : [])
    .map(product => normalizeMarketplaceProduct(product)).filter(Boolean);
}

async function loadMarketplaceProducts(force = false) {
  if (shopCatalogLoadPromise && !force) return shopCatalogLoadPromise;
  if (shopCatalogStatus === "ready" && !force) return;
  shopCatalogStatus = "loading";
  shopCatalogLoadPromise = (async () => {
    try {
      let feed = null;
      if (typeof window.fetchLiveMarketplaceProducts === "function") {
        try { feed = await window.fetchLiveMarketplaceProducts(force, ""); } catch { /* Use the bundled source snapshot when offline. */ }
      }
      if (!feed || !Array.isArray(feed.products)) {
        const response = await fetch(`assets/marketplace-products.json?v=${Date.now()}`, { cache: "no-store" });
        if (!response.ok) throw new Error("Không tải được danh mục Tiki.");
        feed = await response.json();
      }
      shopCatalog = Array.isArray(feed.products)
        ? feed.products.map(normalizeMarketplaceProduct).filter(product => product?.imageUrl)
        : [];
      shopCatalogUpdatedAt = String(feed.updatedAt || "");
      shopCatalogSources = feed.sources || null;
      shopCatalogStatus = "ready";
    } catch {
      shopCatalog = [];
      shopCatalogSources = null;
      shopCatalogStatus = "error";
    } finally {
      shopCatalogLoadPromise = null;
      if (state.page === "shop" && state.role === "buyer") {
        if (shopCatalog.length && !shopVisibleProducts().length) {
          state.shopQuery = "";
          state.shopPlatform = "all";
          state.shopCategory = "Tất cả";
          saveState();
        }
        render();
      }
    }
  })();
  return shopCatalogLoadPromise;
}
window.ensureMarketplaceProducts = loadMarketplaceProducts;

let sharedSellerProducts = [];
window.setSharedSellerCatalog = function setSharedSellerCatalog(products) {
  sharedSellerProducts = Array.isArray(products) ? products : [];
  if (state.page === "shop") render();
};

function sellerShopCatalog() {
  return sharedSellerProducts.filter(product => /^https:\/\//i.test(String(product.imageUrl || ""))).map(product => ({
    id: `seller-${product.sellerId}-${product.productId}`,
    sellerId: product.sellerId,
    sellerProductId: Number(product.productId),
    name: product.name,
    category: "Cửa hàng nội bộ",
    shop: product.storeName || "Cửa hàng người bán",
    platform: "internal",
    platformName: "Cửa hàng trong hệ thống",
    price: Number(product.price) || 0,
    imageUrl: product.imageUrl || "",
    imageUrls: Array.isArray(product.imageUrls) ? product.imageUrls : [],
    description: String(product.description || product.descriptionHtml || "").slice(0, 8000),
    oldPrice: Number(product.price) || 1,
    rating: 5,
    sold: String(Number(product.qtySold) || 0),
    icon: "📦",
    theme: "tech",
    badge: "Người bán trong hệ thống",
    query: product.name,
    stock: Number(product.stock) || 0
  }));
}

function shopProductById(productId) {
  return [...customMarketplaceCatalog(), ...shopCatalog, ...sellerShopCatalog()].find(item => String(item.id) === String(productId));
}

function shopVisibleProducts() {
  const query = (state.shopQuery || "").trim().toLocaleLowerCase("vi");
  let products = [...customMarketplaceCatalog(), ...shopCatalog, ...sellerShopCatalog()].filter(product => {
    const matchesPlatform = !state.shopPlatform || state.shopPlatform === "all" || product.platform === state.shopPlatform;
    const matchesCategory = state.shopCategory === "Tất cả" || (state.shopCategory === "Đã lưu"
      ? state.shopSavedIds.some(id => String(id) === String(product.id))
      : product.category === state.shopCategory || (state.shopCategory === "Cửa hàng nội bộ" && product.platform === "internal"));
    const searchText = `${product.name} ${product.category} ${product.shop} ${product.platformName}`.toLocaleLowerCase("vi");
    return matchesPlatform && matchesCategory && (!query || searchText.includes(query));
  });

  if (state.shopSort === "price-low") products.sort((a, b) => a.price - b.price);
  if (state.shopSort === "price-high") products.sort((a, b) => b.price - a.price);
  if (state.shopSort === "rating") products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  if (state.shopSort === "sold") products.sort((a, b) => parseFloat(b.sold.replace(",", ".")) - parseFloat(a.sold.replace(",", ".")));
  return products;
}

function normalizeShoppingText(value) {
  return String(value || "").toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function shoppingBudgetFromQuery(query) {
  const normalized = normalizeShoppingText(query);
  const number = String.raw`(\d+(?:[.,]\d+)?)`;
  const cuePattern = new RegExp(String.raw`\b(?:duoi|toi da|khong qua|tam gia|ngan sach(?: la)?|budget|max(?:imum)?)\s*${number}\s*(trieu|tr|nghin|ngan|k|vnd|dong|d)?\b`, "i");
  const unitPattern = new RegExp(String.raw`\b${number}\s*(trieu|tr|nghin|ngan|k|vnd|dong|d)\b`, "i");
  const match = normalized.match(cuePattern) || normalized.match(unitPattern);
  if (!match) return null;

  const rawValue = match[1];
  const rawUnit = (match[2] || "").toLowerCase();
  const hasThousandsSeparators = /[.,]\d{3}$/.test(rawValue) && !["trieu", "tr"].includes(rawUnit);
  const value = hasThousandsSeparators
    ? Number(rawValue.replace(/[.,]/g, ""))
    : Number(rawValue.replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) return null;
  if (rawUnit === "trieu" || rawUnit === "tr") return value * 1_000_000;
  if (rawUnit === "nghin" || rawUnit === "ngan" || rawUnit === "k") return value * 1_000;
  return value;
}

function getShoppingProductRecommendations(query, sourceProducts = null) {
  const normalizedQuery = normalizeShoppingText(query);
  const ignored = new Set(["tim", "mua", "can", "muon", "cho", "minh", "toi", "mot", "loai", "nao", "duoi", "gia", "tot", "re", "san", "pham", "phu", "hop", "voi", "khong", "qua", "ngan", "sach", "tam", "trung", "budget", "da", "trieu", "tr", "nghin", "k", "vnd", "dong", "tiki", "lazada", "so", "sanh", "pin", "di", "hoc"]);
  const tokens = normalizedQuery.split(/[^\p{L}\p{N}]+/u).filter(token => token.length > 1 && !ignored.has(token) && !/^\d/.test(token));
  const budget = shoppingBudgetFromQuery(query);
  const catalog = Array.isArray(sourceProducts) ? sourceProducts : shopCatalog;
  const intentFilters = [
    { query: /\b(?:tai nghe|headphone|earbud)s?\b/, product: /\b(?:tai nghe|headphone|earbud)s?\b/ },
    { query: /\b(?:dien thoai|smartphone|iphone|mobile phone)s?\b/, product: /\b(?:dien thoai|smartphone|iphone|mobile phone)s?\b/ },
    { query: /\b(?:balo|backpack)s?\b/, product: /\b(?:balo|backpack)s?\b/ },
    { query: /\b(?:chuot|mouse)s?\b/, product: /\b(?:chuot|mouse)s?\b/ },
    { query: /\b(?:loa|speaker)s?\b/, product: /\b(?:loa|speaker)s?\b/ }
  ];
  const intentFilter = intentFilters.find(filter => filter.query.test(normalizedQuery));
  const candidates = catalog.filter(product => product.marketplace === true && ["tiki", "lazada"].includes(String(product.platform || "").toLowerCase())).map(product => {
    const searchable = normalizeShoppingText(`${product.name} ${product.category}`);
    const matchedTokens = tokens.filter(token => searchable.includes(token));
    const score = matchedTokens.reduce((sum, token) => sum + token.length + 2, 0);
    const minimumCoverage = tokens.length > 1 ? 0.65 : 1;
    const relevant = matchedTokens.length > 0 && matchedTokens.length / tokens.length >= minimumCoverage;
    const hasProductImage = /^https:\/\//i.test(String(product.imageUrl || ""));
    const matchesIntent = !intentFilter || intentFilter.product.test(searchable);
    return { ...product, recommendationScore: score, relevant, hasProductImage, matchesIntent };
  }).filter(product => product.relevant && product.matchesIntent && (!budget || product.price <= budget));
  candidates.sort((a, b) => b.recommendationScore - a.recommendationScore || a.price - b.price);
  return candidates.slice(0, 4).map(({ recommendationScore, relevant, hasProductImage, matchesIntent, ...product }) => product);
}

window.getShoppingProductRecommendations = getShoppingProductRecommendations;

async function getShoppingProductRecommendationsForQuery(query) {
  await loadMarketplaceProducts().catch(() => {});
  let liveCatalog = [];
  window.marketplaceProductSources = shopCatalogSources || null;
  if (typeof window.fetchLiveMarketplaceProducts === "function") {
    try {
      const feed = await window.fetchLiveMarketplaceProducts(false, query);
      liveCatalog = (Array.isArray(feed?.products) ? feed.products : []).map(normalizeMarketplaceProduct).filter(Boolean);
      window.marketplaceProductSources = feed.sources || window.marketplaceProductSources;
      if (liveCatalog.length) {
        const merged = new Map([...shopCatalog, ...liveCatalog].map(product => [String(product.id), product]));
        shopCatalog = [...merged.values()];
        shopCatalogUpdatedAt = String(feed.updatedAt || shopCatalogUpdatedAt);
        shopCatalogSources = feed.sources || shopCatalogSources;
      }
    } catch { /* Keep using the latest catalog already loaded in Shop. */ }
  }
  const catalog = [...liveCatalog, ...shopCatalog].filter(product => product.marketplace === true && ["tiki", "lazada"].includes(String(product.platform || "").toLowerCase()));
  return getShoppingProductRecommendations(query, [...new Map(catalog.map(product => [String(product.id), product])).values()]);
}
window.getShoppingProductRecommendationsForQuery = getShoppingProductRecommendationsForQuery;

function shoppingProductMessageCards(products) {
  if (!Array.isArray(products) || !products.length) return "";
  return `<div class="shopping-chat-products">${products.slice(0, 4).map(product => {
    const imageUrl = typeof product.imageUrl === "string" && /^https?:\/\//i.test(product.imageUrl) ? product.imageUrl : "";
    const image = imageUrl
      ? `<img src="${esc(imageUrl)}" alt="${esc(product.name)}" loading="lazy">`
      : `<span aria-label="Ảnh minh họa">${esc(product.icon || "🛍️")}</span>`;
    const source = esc(product.shop || (product.platform === "lazada" ? "Người bán trên Lazada" : "Người bán trên Tiki"));
    const action = `<div class="shopping-chat-product-actions"><button class="chat-product-buy-button" type="button" data-chat-product-buy="${esc(product.id)}">Mua sản phẩm</button><button class="chat-product-cart-button" type="button" data-chat-product-add="${esc(product.id)}">Thêm giỏ</button>${product.marketplace && product.productUrl ? `<a class="chat-marketplace-link" href="${esc(product.productUrl)}" target="_blank" rel="noopener noreferrer">Nguồn ↗</a>` : ""}</div>`;
    return `<article class="shopping-chat-product" data-chat-product-card="${esc(product.id)}"><button class="shopping-chat-product-image ${esc(product.theme || "home")}" type="button" data-chat-product-open="${esc(product.id)}" aria-label="Xem ảnh và chi tiết ${esc(product.name)}">${image}</button><div class="shopping-chat-product-info"><small>${source}</small><b><button class="chat-product-title-button" type="button" data-chat-product-open="${esc(product.id)}">${esc(product.name)}</button></b><strong>${money(product.price)}</strong>${action}</div></article>`;
  }).join("")}</div>`;
}

function updateShoppingProductDetailGallery(session) {
  const image = document.getElementById("chatProductDetailImage");
  const counter = document.getElementById("chatProductDetailCounter");
  if (!image || !session?.images?.length) return;
  const count = session.images.length;
  session.index = ((session.index % count) + count) % count;
  image.src = session.images[session.index];
  image.alt = `${session.product.name} · ảnh ${session.index + 1}`;
  if (counter) counter.textContent = `${session.index + 1} / ${count}`;
  document.querySelectorAll("[data-chat-detail-prev], [data-chat-detail-next]").forEach(button => { button.hidden = count < 2; });
}

async function openShoppingProductDetails(productId) {
  const product = shopProductById(productId);
  if (!product) return;
  const startingImages = [...new Set([...(product.imageUrls || []), product.imageUrl].map(safeHttpsUrl).filter(Boolean))];
  const session = { product, images: startingImages, index: 0 };
  window.activeShoppingProductDetail = session;
  setCustomModal(`
    <button class="modal-close" id="modalClose" type="button" aria-label="Đóng">×</button>
    <div class="shopping-product-detail">
      <div class="shopping-product-detail-gallery">
        <button class="shopping-detail-arrow previous" type="button" data-chat-detail-prev aria-label="Ảnh trước">‹</button>
        <img id="chatProductDetailImage" src="${startingImages[0] || ""}" alt="${esc(product.name)}" ${startingImages.length ? "" : "hidden"}>
        <div class="shopping-detail-no-image" ${startingImages.length ? "hidden" : ""}>Chưa có ảnh sản phẩm</div>
        <button class="shopping-detail-arrow next" type="button" data-chat-detail-next aria-label="Ảnh tiếp theo" ${startingImages.length < 2 ? "hidden" : ""}>›</button>
        <span class="shopping-detail-image-counter" id="chatProductDetailCounter" ${startingImages.length < 2 ? "hidden" : ""}></span>
      </div>
      <div class="shopping-product-detail-content">
        <span class="shopping-product-detail-source">${esc(product.platformName || product.shop || "Cửa hàng")} · ${esc(product.shop || "")}</span>
        <h2>${esc(product.name)}</h2>
        <strong class="shopping-product-detail-price">${money(product.price)}</strong>
        <div class="shopping-product-detail-description" id="chatProductDetailDescription">${product.description ? esc(product.description).replace(/\n/g, "<br>") : "Đang tải mô tả từ sàn…"}</div>
        <small class="shopping-product-detail-origin" id="chatProductDetailOrigin">Thông tin sản phẩm do sàn cung cấp.</small>
        <div class="shopping-product-detail-actions">
          <button class="button button-primary" type="button" data-chat-product-buy="${esc(product.id)}">Mua sản phẩm</button>
          <button class="button button-quiet" type="button" data-chat-product-add="${esc(product.id)}">Thêm vào giỏ</button>
          ${product.productUrl ? `<a class="button button-quiet" href="${esc(product.productUrl)}" target="_blank" rel="noopener noreferrer">Mở trên ${esc(product.platformName || "sàn")} ↗</a>` : ""}
        </div>
      </div>
    </div>`);
  document.getElementById("modalBackdrop")?.classList.add("product-detail-open");
  document.querySelector("#modalBackdrop .modal")?.classList.add("shopping-product-detail-modal");
  updateShoppingProductDetailGallery(session);
  if (product.marketplace && typeof window.fetchMarketplaceProductDetails === "function") {
    try {
      const details = await window.fetchMarketplaceProductDetails(product);
      if (window.activeShoppingProductDetail !== session) return;
      const description = String(details?.description || product.description || "Mô tả chi tiết hiện chưa được sàn cung cấp.");
      const descriptionNode = document.getElementById("chatProductDetailDescription");
      if (descriptionNode) descriptionNode.innerHTML = esc(description).replace(/\n/g, "<br>");
      const detailsImages = Array.isArray(details?.imageUrls) ? details.imageUrls.map(safeHttpsUrl).filter(Boolean) : [];
      session.images = [...new Set([...detailsImages, ...session.images])];
      session.index = 0;
      const noImage = document.querySelector(".shopping-detail-no-image");
      if (noImage) noImage.hidden = session.images.length > 0;
      const detailImage = document.getElementById("chatProductDetailImage");
      if (detailImage) detailImage.hidden = session.images.length === 0;
      const origin = document.getElementById("chatProductDetailOrigin");
      if (origin) origin.textContent = details?.description || detailsImages.length ? `Chi tiết được tải từ ${product.platformName || "sàn"}.` : `Mô tả chi tiết từ ${product.platformName || "sàn"} hiện chưa khả dụng.`;
      updateShoppingProductDetailGallery(session);
    } catch {
      const descriptionNode = document.getElementById("chatProductDetailDescription");
      if (descriptionNode && !product.description) descriptionNode.textContent = "Chưa tải được mô tả chi tiết. Bạn vẫn có thể xem ảnh và thông tin cơ bản của sản phẩm.";
      const origin = document.getElementById("chatProductDetailOrigin");
      if (origin) origin.textContent = `Không kết nối được nguồn chi tiết ${product.platformName || "sàn"} lúc này.`;
    }
  }
}

function shopProductCard(product) {
  const discount = product.sellerProductId ? 0 : Math.max(0, Math.round((1 - product.price / product.oldPrice) * 100));
  const saved = state.shopSavedIds.includes(product.id);
  const inCart = state.cart.some(item => String(item.id) === String(product.id));
  const buyAction = `<button class="shop-buy-link" type="button" data-shop-buy="${esc(product.id)}">Mua ngay <span>→</span></button>`;
  const productImage = product.imageUrl && safeHttpsUrl(product.imageUrl)
    ? `<img class="shop-product-image" src="${esc(product.imageUrl)}" alt="${esc(product.name)}" loading="lazy">`
    : `<span class="shop-product-emoji" aria-hidden="true">${esc(product.icon || "🛍️")}</span>`;
  return `
    <article class="shop-product-card">
      <div class="shop-product-visual ${product.theme}">
        <span class="shop-product-badge">${esc(product.badge || (product.marketplace ? "Từ sàn" : "Gợi ý"))}</span>
        <button class="shop-save-button ${saved ? "saved" : ""}" type="button" data-shop-save="${product.id}" aria-label="${saved ? "Bỏ lưu" : "Lưu sản phẩm"}" title="${saved ? "Bỏ lưu" : "Lưu sản phẩm"}">${saved ? "♥" : "♡"}</button>
        ${productImage}
        ${product.sellerProductId || product.marketplace || !discount ? "" : `<span class="shop-discount">-${discount}%</span>`}
      </div>
      <div class="shop-product-info">
        <div class="shop-product-source"><span class="shop-platform-dot ${product.platform}"></span>${esc(product.platformName)} <span>·</span> ${esc(product.shop)}</div>
        <h3>${esc(product.name)}</h3>
        <div class="shop-price-row"><strong>${money(product.price)}</strong>${product.sellerProductId ? "" : `<del>${money(product.oldPrice)}</del>`}</div>
        <div class="shop-product-meta">${product.rating ? `<span>★ ${Number(product.rating).toFixed(1)}</span>` : ""}${product.sold ? `<span>Đã bán ${esc(product.sold)}</span>` : product.marketplace ? `<span>Dữ liệu từ ${esc(product.platformName)}</span>` : ""}</div>
        <div class="shop-card-actions">
          ${buyAction}
          <button class="shop-cart-button ${inCart ? "in-cart" : ""}" type="button" data-shop-add="${product.id}" aria-label="Thêm vào giỏ hàng" title="${inCart ? "Thêm tiếp vào giỏ hàng" : "Thêm vào giỏ hàng"}">${sidebarIcon("cart")}</button>
        </div>
      </div>
    </article>`;
}

function addShopProductToCart(productId, { buyNow = false } = {}) {
  const product = shopProductById(productId);
  if (!product) return false;
  const existing = state.cart.find(item => String(item.id) === String(product.id));
  const cartHasInternalProducts = state.cart.some(item => item.sellerProductId);
  const productIsInternal = Boolean(product.sellerProductId);
  if ((productIsInternal && state.cart.some(item => !item.sellerProductId)) ||
      (!productIsInternal && cartHasInternalProducts) ||
      (product.sellerId && state.cart.some(item => item.sellerId && item.sellerId !== product.sellerId))) {
    toast("Mỗi đơn demo chỉ gồm sản phẩm từ một cửa hàng. Hãy xóa sản phẩm khác khỏi giỏ trước.", true);
    return false;
  }
  if (product.sellerProductId && (!product.stock || (!buyNow && Number(existing?.qty || 0) >= product.stock))) {
    toast(product.stock ? "Số lượng trong giỏ đã đạt tồn kho hiện tại." : "Sản phẩm này hiện đã hết hàng.", true);
    return false;
  }
  if (existing) {
    if (!buyNow) existing.qty = Number(existing.qty || 0) + 1;
    existing.selected = true;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1,
      icon: product.icon,
      imageUrl: product.imageUrl || "",
      shop: product.shop,
      platform: product.platform,
      platformName: product.platformName,
      productUrl: product.productUrl || "",
      marketplace: Boolean(product.marketplace || ["shopee", "tiktok", "lazada", "tiki"].includes(product.platform)),
      selected: true,
      sellerProductId: product.sellerProductId || null,
      sellerId: product.sellerId || null
    });
  }
  if (buyNow) state.cart.forEach(item => { item.selected = String(item.id) === String(product.id); });
  saveState();
  if (buyNow) go("orders");
  else render();
  toast(buyNow ? `Đã chọn “${product.name}” để mua ngay.` : `Đã thêm “${product.name}” vào giỏ hàng.`);
  return true;
}

function cartItemCount() {
  return state.cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
}

function selectedCartItems() {
  return state.cart.filter(item => item.selected !== false);
}

const demoMarketplaceVouchers = [
  { id: "shopee-demo-12", platform: "shopee", name: "Shopee", code: "SHOPEE12", label: "Giảm 12%", kind: "percent", value: 12, maxDiscount: 30000, minSpend: 150000, tone: "platform-shopee", expiry: "31/12/2026" },
  { id: "tiki-demo-20k", platform: "tiki", name: "Tiki", code: "TIKI20K", label: "Giảm 20.000₫", kind: "fixed", value: 20000, maxDiscount: 20000, minSpend: 150000, tone: "platform-tiki", expiry: "31/12/2026" },
  { id: "lazada-demo-15", platform: "lazada", name: "Lazada", code: "LAZADA15", label: "Giảm 15%", kind: "percent", value: 15, maxDiscount: 50000, minSpend: 200000, tone: "platform-lazada", expiry: "31/12/2026" },
  { id: "tiktok-demo-10", platform: "tiktok", name: "TikTok Shop", code: "TIKTOK10", label: "Giảm 10%", kind: "percent", value: 10, maxDiscount: 25000, minSpend: 100000, tone: "platform-tiktok", expiry: "31/12/2026" }
];

const marketplaceOfferSources = [
  { id: "shopee", name: "Shopee", logo: "assets/marketplaces/shopee.png", theme: "shopee" },
  { id: "tiki", name: "Tiki", logo: "assets/marketplaces/tiki.png", theme: "tiki" },
  { id: "lazada", name: "Lazada", logo: "assets/marketplaces/lazada.png", theme: "lazada" },
  { id: "tiktok", name: "TikTok Shop", logo: "assets/marketplaces/tiktok-shop.png", theme: "tiktok" }
];

function voucherById(id) {
  return demoMarketplaceVouchers.find(voucher => voucher.id === id) || null;
}

function cartVoucherPricing(items, voucherId = state.appliedVoucherId) {
  const itemDiscounts = items.map(() => 0);
  const subtotal = items.reduce((sum, item) => sum + Math.max(0, Number(item.price) || 0) * Math.max(0, Number(item.qty) || 0), 0);
  const voucher = voucherById(voucherId);
  if (!voucher) return { subtotal, discount: 0, total: subtotal, itemDiscounts, voucher: null, eligibleSubtotal: 0, reason: "" };

  const eligible = items.map((item, index) => ({ index, line: Math.max(0, Number(item.price) || 0) * Math.max(0, Number(item.qty) || 0) }))
    .filter(entry => String(items[entry.index].platform || "").toLowerCase() === voucher.platform && !items[entry.index].sellerProductId);
  const eligibleSubtotal = eligible.reduce((sum, entry) => sum + entry.line, 0);
  if (!eligible.length) return { subtotal, discount: 0, total: subtotal, itemDiscounts, voucher, eligibleSubtotal, reason: `Mã chỉ áp dụng cho sản phẩm ${voucher.name}.` };
  if (eligibleSubtotal < voucher.minSpend) return { subtotal, discount: 0, total: subtotal, itemDiscounts, voucher, eligibleSubtotal, reason: `Cần tối thiểu ${money(voucher.minSpend)} cho sản phẩm ${voucher.name}.` };

  const rawDiscount = voucher.kind === "percent" ? Math.floor(eligibleSubtotal * voucher.value / 100) : voucher.value;
  const discount = Math.min(eligibleSubtotal, voucher.maxDiscount, rawDiscount);
  const shares = eligible.map(entry => {
    const exact = eligibleSubtotal ? discount * entry.line / eligibleSubtotal : 0;
    const floor = Math.floor(exact);
    itemDiscounts[entry.index] = floor;
    return { index: entry.index, remainder: exact - floor };
  });
  let remaining = discount - itemDiscounts.reduce((sum, value) => sum + value, 0);
  shares.sort((a, b) => b.remainder - a.remainder).forEach(entry => {
    if (remaining > 0) { itemDiscounts[entry.index] += 1; remaining -= 1; }
  });
  return { subtotal, discount, total: subtotal - discount, itemDiscounts, voucher, eligibleSubtotal, reason: "" };
}

window.getSimulatedCartPricing = cartVoucherPricing;

function openSimulatedCheckout() {
  const items = selectedCartItems();
  if (!items.length) { toast("Chọn ít nhất một sản phẩm để mua.", true); return; }
  const internal = items.every(item => item.sellerProductId && item.sellerId);
  const external = items.every(item => !item.sellerProductId && !item.sellerId);
  if (!internal && !external) { toast("Các món được chọn cần cùng thuộc một loại đơn mô phỏng.", true); return; }
  const profile = window.profileUiState?.profile || {};
  const pricing = cartVoucherPricing(items);
  const savedAddress = String(profile.shippingAddress || "").split(",").map(part => part.trim()).filter(Boolean);
  const savedStreet = savedAddress.length > 2 ? savedAddress.slice(0, -2).join(", ") : (savedAddress[0] || "");
  const savedWard = savedAddress.length > 2 ? savedAddress[savedAddress.length - 2] : "";
  const savedProvince = savedAddress.length > 1 ? savedAddress[savedAddress.length - 1] : "";
  const total = pricing.total;
  window.pendingSimulatedCheckout = { itemIds: items.map(item => String(item.id)), type: internal ? "internal" : "marketplace", voucherId: pricing.discount ? pricing.voucher.id : "", discount: pricing.discount };
  setCustomModal(`
    <button class="modal-close" id="modalClose" type="button" aria-label="Đóng">×</button>
    <div class="modal-icon">${sidebarIcon("cart")}</div>
    <div class="eyebrow">ĐƠN HÀNG MÔ PHỎNG</div>
    <h2>Xác nhận mua hàng</h2>
    <p>${items.length} sản phẩm · Tạm tính ${money(pricing.subtotal)}${pricing.discount ? ` · Voucher ${esc(pricing.voucher.code)} −${money(pricing.discount)}` : ""} · Tổng cộng <strong>${money(total)}</strong></p>
    <form id="simulatedCheckoutForm" class="simulated-checkout-form">
      <label>Người nhận<input name="shippingName" maxlength="80" value="" autocomplete="off" required></label>
      <label>Số điện thoại nhận hàng<input name="shippingPhone" type="tel" maxlength="24" autocomplete="tel" inputmode="tel" pattern="[+0-9()\\s-]{9,24}" value="${esc(profile.phone || "")}" placeholder="Ví dụ: 0901234567" required></label>
      <fieldset class="shipping-address-fields"><legend>Địa chỉ nhận hàng</legend>
        <label class="shipping-street-field">Số nhà, tên đường<input name="shippingStreet" maxlength="120" autocomplete="address-line1" value="${esc(savedStreet)}" placeholder="Số nhà, tên đường" required></label>
        <label>Phường/Xã<input name="shippingWard" maxlength="80" autocomplete="address-level3" value="${esc(savedWard)}" placeholder="Phường hoặc xã" required></label>
        <label>Tỉnh/Thành phố<input name="shippingProvince" maxlength="80" autocomplete="address-level1" value="${esc(savedProvince)}" placeholder="Tỉnh hoặc thành phố" required></label>
      </fieldset>
      <fieldset><legend>Phương thức thanh toán demo</legend>
        <label><input type="radio" name="paymentMethod" value="MoMo demo" checked> Ví MoMo mô phỏng</label>
        <label><input type="radio" name="paymentMethod" value="Thẻ ngân hàng demo"> Thẻ ngân hàng mô phỏng</label>
        <label><input type="radio" name="paymentMethod" value="Thanh toán khi nhận hàng demo"> Thanh toán khi nhận hàng</label>
      </fieldset>
      <p class="simulated-payment-note">Đây là thanh toán mô phỏng. Không nhập số thẻ/OTP, không trừ tiền và không gửi đơn sàn ra bên ngoài.</p>
      <div class="modal-actions"><button class="button button-quiet" id="modalCancel" type="button">Quay lại giỏ</button><button class="button button-primary" id="confirmSimulatedPaymentButton" type="submit">Xác nhận mua · ${money(total)}</button></div>
    </form>`);
  document.querySelector('#simulatedCheckoutForm input[name="shippingName"]')?.focus();
}

function updateShopGrid() {
  const grid = document.getElementById("shopProductGrid");
  const count = document.getElementById("shopResultCount");
  if (!grid) return;
  const products = shopVisibleProducts();
  grid.innerHTML = products.length
    ? products.map(shopProductCard).join("")
    : `<div class="shop-empty-state">Không tìm thấy sản phẩm phù hợp. Hãy thử từ khóa hoặc danh mục khác.</div>`;
  if (count) count.textContent = `${products.length} sản phẩm gợi ý`;
}

function shopPage() {
  const products = shopVisibleProducts();
  const categoryIcons = { "Tất cả": "✦", "Cửa hàng nội bộ": "⌂", "Điện tử": "▣", "Phụ kiện": "◈", "Gia dụng": "⌂", "Thời trang": "♧", "Học tập": "✎" };
  const categories = shopCategories.map(category => `
    <button type="button" class="shop-category-chip ${state.shopCategory === category ? "active" : ""}" data-shop-category="${esc(category)}"><span aria-hidden="true">${categoryIcons[category] || "✦"}</span>${esc(category)}</button>
  `).join("");
  const platforms = shopPlatformFilters.map(item => `<button type="button" class="shop-platform-chip ${(state.shopPlatform || "all") === item.key ? "active" : ""}" data-shop-platform="${esc(item.key)}">${esc(item.label)}</button>`).join("");
  const cartCount = state.cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  const heroImages = shopHeroSlides.map((src, index) => `<div class="shop-hero-illustration ${index === shopHeroSlideIndex ? "active" : ""}" data-shop-hero-image="${index}" aria-hidden="${index !== shopHeroSlideIndex}"><div class="shop-hero-frame"></div><img class="shop-hero-cutout" src="${src}" alt="" aria-hidden="true" ${index === shopHeroSlideIndex ? "fetchpriority=\"high\"" : "loading=\"lazy\""}></div>`).join("");
  const heroDots = shopHeroSlides.map((_, index) => `<button type="button" class="${index === shopHeroSlideIndex ? "active" : ""}" data-shop-hero-slide="${index}" aria-label="Hiển thị ảnh ${index + 1}" aria-pressed="${index === shopHeroSlideIndex}"></button>`).join("");
  return `${heading("SHOP / KHÁM PHÁ SẢN PHẨM", "Lướt xem sản phẩm bạn yêu thích", "Khám phá nhiều mặt hàng từ các cửa hàng và nền tảng khác nhau trong cùng một nơi.", `<button type="button" class="shop-cart-top-button" data-go="orders">${sidebarIcon("cart")} Giỏ hàng <span>${cartCount}</span></button>`)}
    <section class="shop-hero-banner">
      <div class="shop-hero-copy">
        <span class="shop-hero-kicker">PRIVACY-FIRST AI · SHOP</span>
        <h2>Mỗi ngày một lựa chọn<br><em>phù hợp với bạn.</em></h2>
        <p>Tìm món đồ cần thiết, xem nhanh giá tham khảo và chọn cửa hàng để tiếp tục tìm hiểu.</p>
        <button type="button" class="shop-hero-button" data-shop-scroll>Khám phá ngay <span>→</span></button>
      </div>
      <div class="shop-hero-art shop-hero-image" aria-hidden="true">
        ${heroImages}
      </div>
      <div class="shop-hero-dots">${heroDots}</div>
    </section>
    <section class="shop-toolbar-panel" id="shopToolbarPanel">
      <div class="shop-toolbar-top">
        <div class="shop-toolbar-title"><span class="shop-toolbar-icon">${sidebarIcon("shop")}</span><div><h2>Khám phá cửa hàng</h2><p>Sản phẩm được trộn từ nhiều shop và sàn thương mại</p></div></div>
        <span class="shop-toolbar-flower" aria-hidden="true">✦</span>
      </div>
      <div class="shop-data-actions"><span class="shop-feed-status">${shopCatalogStatus === "loading" ? "\u0110ang t\u1ea3i ngu\u1ed3n s\u1ea3n ph\u1ea9m\u2026" : `${shopCatalogSources?.tiki?.live ? `Tiki c\u1eadp nh\u1eadt ${esc(shopCatalogUpdatedAt || "tr\u1ef1c ti\u1ebfp")}` : "Tiki d\u00f9ng feed \u0111\u00e3 l\u01b0u"} \u00b7 ${shopCatalogSources?.lazada?.connected ? "Lazada affiliate \u0111\u00e3 k\u1ebft n\u1ed1i" : "Lazada ch\u01b0a k\u1ebft n\u1ed1i affiliate feed"} \u00b7 Shopee/TikTok demo`}</span><div><button type="button" class="shop-refresh-button" id="shopRefreshProducts">Cập nhật sản phẩm</button><button type="button" class="shop-refresh-button" id="shopLinkProductButton">+ Liên kết sản phẩm</button></div></div>
      <form class="shop-link-product-form" id="shopLinkProductForm" hidden>
        <label>Link sản phẩm từ Tiki / Shopee / Lazada / TikTok Shop<input id="shopProductUrlInput" type="url" maxlength="2048" placeholder="https://..." required></label>
        <div class="shop-manual-product-fields" id="shopManualProductFields" hidden>
          <label>Tên sản phẩm<input id="shopProductNameInput" maxlength="180"></label>
          <label>Giá tham khảo (₫)<input id="shopProductPriceInput" type="number" min="1" max="100000000000"></label>
          <label>Danh mục<input id="shopProductCategoryInput" maxlength="60" value="Khác"></label>
          <label>Tên cửa hàng<input id="shopProductStoreInput" maxlength="100" value="Cửa hàng trên sàn"></label>
          <label>Link ảnh HTTPS (không bắt buộc)<input id="shopProductImageInput" type="url" maxlength="2048" placeholder="https://..."></label>
        </div>
        <div class="shop-link-product-actions"><small id="shopLinkProductMessage">Tiki sẽ được tra cứu tự động nếu nguồn trực tiếp trả về sản phẩm. Với các sàn demo, nhập thông tin tham khảo.</small><button class="button button-primary" type="submit">Tra cứu / Lưu link</button></div>
      </form>
      <div class="shop-search-row">
        <div class="shop-search-wrap"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg><input id="shopSearchInput" aria-label="Tìm sản phẩm, danh mục hoặc cửa hàng" value="${esc(state.shopQuery || "")}" placeholder="Tìm sản phẩm, danh mục hoặc cửa hàng..."><button type="button" data-shop-search aria-label="Tìm sản phẩm"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg></button></div>
        <label class="shop-sort-wrap"><span>Sắp xếp</span><select id="shopSortSelect"><option value="recommended" ${state.shopSort === "recommended" ? "selected" : ""}>Gợi ý cho bạn</option><option value="sold" ${state.shopSort === "sold" ? "selected" : ""}>Bán chạy</option><option value="rating" ${state.shopSort === "rating" ? "selected" : ""}>Đánh giá cao</option><option value="price-low" ${state.shopSort === "price-low" ? "selected" : ""}>Giá thấp đến cao</option><option value="price-high" ${state.shopSort === "price-high" ? "selected" : ""}>Giá cao đến thấp</option></select></label>
      </div>
      <div class="shop-platform-list">${platforms}</div>
      <div class="shop-category-list">${categories}</div>
    </section>
    <div class="shop-section-heading"><div><h2><span class="shop-section-flame" aria-hidden="true">🔥</span>Dành cho bạn</h2><p id="shopResultCount">${products.length} sản phẩm gợi ý</p></div><span class="shop-multi-source">Nhiều cửa hàng · Nhiều nền tảng →</span></div>
    <div class="shop-product-grid" id="shopProductGrid">${products.map(shopProductCard).join("")}</div>
    <p class="shop-footnote">Tiki hiển thị sản phẩm thật khi API công khai khả dụng, nếu không sẽ dùng feed đã lưu. Shopee và TikTok là demo; giá và tồn kho không được đồng bộ để thanh toán thật.</p>`;
}

function shoppingPage() {
  const messages = state.chatMessages.map(m => `<div class="chat-message ${m.from === "user" ? "user" : "assistant"}${Array.isArray(m.products) && m.products.length ? " has-products" : ""}"><div class="chat-message-text">${esc(m.text)}</div>${shoppingProductMessageCards(m.products)}<small>${m.from === "user" ? "Bạn" : "Trợ lý mua sắm"}</small></div>`).join("");
  const scanHistory = (state.aiScanHistory || []).slice(0, 6).map(item => {
    const result = item.result || {};
    const score = Number(item.risk_score ?? result.risk_score ?? 0);
    const level = score >= 60 ? "high" : score >= 25 ? "warning" : "normal";
    const inputName = { url: "Đường link", text: "Tin nhắn", image: "Ảnh chụp" }[item.input_type] || "Nội dung";
    return `<div class="list-row link-history-row"><span class="list-icon ${level === "normal" ? "refund" : "spend"}">${level === "normal" ? "✓" : "!"}</span><div class="list-main"><b>${esc(inputName)} · ${score}/100</b><small>${esc(result.label || "Đã phân tích")} · ${esc(new Date(item.created_at).toLocaleString("vi-VN"))}</small></div><span class="status-chip ${level}">${esc(result.label || "Đã quét")}</span></div>`;
  }).join("");
  const linkHistory = scanHistory || `<p class="muted-note">Lịch sử quét sẽ xuất hiện tại đây sau lần phân tích đầu tiên.</p>`;

  return `<section class="shopping-hero">
      <div class="shopping-hero-copy"><div class="shopping-hero-kicker">AI SHOPPING ASSISTANT</div><h1>T\u00ecm m\u00f3n \u0111\u1ed3 ph\u00f9 h\u1ee3p v\u1edbi b\u1ea1n <span aria-hidden="true">\u2661</span></h1><p>Tr\u00f2 chuy\u1ec7n \u0111\u1ec3 t\u00ecm s\u1ea3n ph\u1ea9m ho\u1eb7c qu\u00e9t link, tin nh\u1eafn \u0111\u00e1ng ng\u1edd tr\u01b0\u1edbc khi mua.</p></div>
      <img class="shopping-hero-robot" src="assets/assistant-shopping-robot.png" alt="Shopping assistant robot" loading="eager">
      <span class="shopping-hero-heart" aria-hidden="true">\u2665</span>
    </section>
    <div class="shopping-layout">
      <section class="panel shopping-chat-panel">
        <div class="assistant-heading"><div class="assistant-avatar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5v5m0 9v5M2.5 12h5m9 0h5M5.3 5.3l3.5 3.5m6.4 6.4 3.5 3.5m0-13.4-3.5 3.5m-6.4 6.4-3.5 3.5"/><path d="m12 8 1.35 2.65L16 12l-2.65 1.35L12 16l-1.35-2.65L8 12l2.65-1.35L12 8Z"/></svg></div><div class="assistant-heading-copy"><b>Tr\u1ee3 l\u00fd mua s\u1eafm AI</b><small>Tr\u1ee3 l\u00fd mua s\u1eafm v\u00e0 an to\u00e0n</small></div><button class="clear-chat-button" id="clearShoppingChatButton" type="button" title="X\u00f3a l\u1ecbch s\u1eed cu\u1ed9c tr\u00f2 chuy\u1ec7n" aria-label="X\u00f3a l\u1ecbch s\u1eed chat">X\u00f3a l\u1ecbch s\u1eed</button><span class="online-tag"><i></i>\u0110ang s\u1eb5n s\u00e0ng</span></div>
        <div class="chat-messages shopping-messages" id="shoppingMessages">${messages}</div>
        <div class="prompt-chips"><button type="button" data-prompt="T\u00ecm tai nghe Bluetooth d\u01b0\u1edbi 500.000\u0111"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 14v-3a7 7 0 0 1 14 0v3"/><rect x="4" y="12" width="4" height="7" rx="2"/><rect x="16" y="12" width="4" height="7" rx="2"/></svg>Tai nghe d\u01b0\u1edbi 500k</button><button type="button" data-prompt="T\u00ecm balo"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="8" width="14" height="13" rx="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2M9 12v5m6-5v5"/></svg>Balo</button><button type="button" data-prompt="So s\u00e1nh \u0111i\u1ec7n tho\u1ea1i t\u1ea7m trung pin t\u1ed1t"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4.5 7v5c0 4.5 3.2 7.4 7.5 9 4.3-1.6 7.5-4.5 7.5-9V7L12 3Z"/><path d="M9 12h6m-3-3v6"/></svg>\u0110i\u1ec7n tho\u1ea1i pin t\u1ed1t</button></div>
        <form id="shoppingChatForm" class="chat-composer"><svg class="shopping-composer-search" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.7"/><path d="m16 16 4.5 4.5"/></svg><input id="shoppingChatInput" placeholder="B\u1ea1n mu\u1ed1n t\u00ecm s\u1ea3n ph\u1ea9m n\u00e0o?" autocomplete="off"><button class="button button-primary" type="submit"><span>G\u1eedi</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/></svg></button></form>
        <div class="image-search-area"><label class="upload-image-button" for="shoppingImageInput"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>T\u00ecm b\u1eb1ng h\u00ecnh \u1ea3nh</label><input type="file" id="shoppingImageInput" accept="image/*" hidden><span id="shoppingImageName">Ch\u1ecdn \u1ea3nh s\u1ea3n ph\u1ea9m t\u1eeb thi\u1ebft b\u1ecb</span><img id="shoppingImagePreview" alt="\u1ea2nh s\u1ea3n ph\u1ea9m xem tr\u01b0\u1edbc" hidden></div>
        <div class="shopping-disclaimer"><span class="shopping-disclaimer-bulb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6m-5 3h4m-5-6.5a7 7 0 1 1 6 0c-.7.5-1 1.2-1 2h-4c0-.8-.3-1.5-1-2Z"/></svg></span><div><b>V\u1ec1 d\u1eef li\u1ec7u v\u00e0 AI</b><p>Tr\u1ee3 l\u00fd d\u00f9ng c\u00f4ng c\u1ee5 t\u00ecm ki\u1ebfm, t\u00f3m t\u1eaft chi ti\u1ebft v\u00e0 qu\u00e9t n\u1ed9i dung. \u0110\u1ea3m b\u1ea3o mua s\u1eafm an to\u00e0n, th\u00f4ng minh h\u01a1n!</p></div><svg class="shopping-disclaimer-shield" viewBox="0 0 44 48" aria-hidden="true"><path d="M22 2 40 9v12c0 12-7 20-18 25C11 41 4 33 4 21V9l18-7Z" fill="#43d98c"/><path d="m13 23 6 6 12-13" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      </section>
      <aside class="shopping-right-column">
        <section class="panel shopping-link-panel">
          <div class="panel-heading shopping-side-heading"><div><h2>Quét rủi ro lừa đảo</h2><p>Phân tích link hoặc nội dung đáng ngờ trước khi phản hồi.</p></div><span class="link-shield small-shield"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 6v6c0 5-3.3 8-8 10-4.7-2-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></svg></span></div>
          <form id="linkCheckForm" class="risk-scan-form">
            <label for="scanInputMode" class="shopping-link-label">Bạn muốn kiểm tra gì?</label>
            <select id="scanInputMode" class="scan-mode-select"><option value="url">Đường link</option><option value="text">Tin nhắn / nội dung</option><option value="image">Ảnh chụp đơn hàng hoặc tin nhắn</option></select>
            <div id="scanUrlFields" class="scan-fields"><label for="productLinkInput" class="shopping-link-label">Dán đường link</label><input id="productLinkInput" type="text" maxlength="2048" placeholder="https://..." autocomplete="url"></div>
            <div id="scanTextFields" class="scan-fields" hidden><label id="scanContentLabel" for="scanTextInput" class="shopping-link-label">Dán nội dung cần kiểm tra</label><textarea id="scanTextInput" maxlength="12000" rows="5" placeholder="Dán tin nhắn, đường link hoặc nội dung đáng ngờ..."></textarea></div>
            <div id="scanImageFields" class="scan-fields" hidden><label for="scanImageInput" class="shopping-link-label">Chọn ảnh để xem trước</label><input id="scanImageInput" type="file" accept="image/*"><img id="scanImagePreview" class="scan-image-preview" alt="Ảnh được chọn để quét" hidden><label for="scanImageTextInput" class="shopping-link-label">Nội dung đã trích xuất từ ảnh</label><textarea id="scanImageTextInput" maxlength="12000" rows="4" placeholder="Dán phần chữ đã OCR. Hãy che số điện thoại, email và số tài khoản trước khi gửi."></textarea><small class="scan-privacy-note">Ảnh chỉ xem trên thiết bị và không được tải lên. Chức năng OCR tự động chưa được tích hợp.</small></div>
            <button class="button button-primary scan-submit" type="submit">Phân tích rủi ro</button>
          </form>
          <div id="linkCheckResult" class="link-result" aria-live="polite"></div>
          <p class="shopping-security-note">Không tự động mở link. Số điện thoại, email và dãy số dài được che trước khi gửi nội dung đến LLM. Điểm rủi ro chỉ hỗ trợ sàng lọc.</p>
        </section>
        <section class="panel shopping-platform-panel">
          <div class="panel-heading"><div><h2>Nguồn sản phẩm</h2><p>Mua sắm và thêm giỏ ngay trong website</p></div></div>
          <p class="marketplace-connection-note">Tiki: tra cứu sản phẩm trực tiếp khi API công khai khả dụng, kèm feed dự phòng đã lưu. Shopee/TikTok: dữ liệu demo hoặc link do bạn nhập. Lazada: chưa kết nối API. Đơn sàn chỉ được lưu dưới dạng mô phỏng; thanh toán thật chưa kết nối.</p>
        </section>
        <section class="panel shopping-history-panel"><div class="panel-heading"><div><h2>Lịch sử quét rủi ro</h2><p>Các lần quét gần đây của tài khoản này</p></div></div><div id="scanHistoryList">${linkHistory}</div></section>
      </aside>
    </div>`;
}
function cartPageIcon(name) {
  const paths = {
    cart: '<path d="M3 4h2l2.1 11.1a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 8H6"/><path d="M8 11h10M8.5 14h9"/><circle cx="10" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>',
    money: '<path d="M4 7.5h16v11H4z"/><path d="M7 7.5V5h13v11"/><circle cx="12" cy="13" r="2.5"/><path d="M6.5 10h1M16.5 16h1"/>',
    truck: '<path d="M3 6h11v11H3z"/><path d="M14 10h4l3 3v4h-7M17 17h-3"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    checklist: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5h6v3H9zM8.5 13l2 2 5-5M8.5 18h7"/>',
    bag: '<path d="M4 8h16l-1 12H5L4 8Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2M9 12h6"/>',
    remove: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.cart}</svg>`;
}

function buyerOrders() {
  const selectedItems = selectedCartItems();
  const pricing = cartVoucherPricing(selectedItems);
  const total = pricing.total;
  const sellerIds = new Set(selectedItems.map(item => item.sellerId).filter(Boolean));
  const onlyInternalProducts = selectedItems.length > 0 && selectedItems.every(item => item.sellerProductId);
  // Older saved demo-cart entries may not have the marketplace flag. Anything
  // that is not an internal seller listing still uses the in-app simulation.
  const externalMarketplaceCart = selectedItems.length > 0 && selectedItems.every(item => !item.sellerProductId && !item.sellerId);
  const canCheckout = (onlyInternalProducts && sellerIds.size === 1 && selectedItems.every(item => item.sellerId && Number.isInteger(Number(item.sellerProductId)))) || externalMarketplaceCart;
  const allSelected = state.cart.length > 0 && state.cart.every(item => item.selected !== false);
  const previousOrders = (state.buyer.orders || []).map(order => {
    const waitingConfirmation = String(order.status || "").startsWith("Ch\u1EDD x\u1EED l\u00FD");
    const statusClass = waitingConfirmation ? "pending" : String(order.status || "").startsWith("\u0110\u00E3 h\u1EE7y") ? "cancelled" : "normal";
    return `
    <tr><td><b>${esc(order.id)}</b></td><td>${esc(order.items)}${order.sellerName ? `<small class="table-sub">Ng\u01B0\u1EDDi b\u00E1n: ${esc(order.sellerName)}</small>` : ""}</td><td><strong>${money(order.total)}</strong>${order.paymentMethod ? `<small class="table-sub">${esc(order.paymentMethod)}</small>` : ""}</td><td>${esc(order.date)}</td><td><span class="status-chip ${statusClass}">${esc(order.status)}</span></td><td>${esc(order.paymentStatus || "?")}</td><td>${waitingConfirmation ? `<button class="cart-cancel-order-button" type="button" data-cancel-buyer-order="${esc(order.id)}">H&#7911;y &#273;&#417;n</button>` : order.status === "Đang giao" ? `<button class="mini-action" type="button" data-order-action="complete" data-order-id="${esc(order.id)}">Đã nhận hàng</button>` : order.status === "Hoàn tất" ? `<button class="mini-action" type="button" data-order-action="refund-request" data-order-id="${esc(order.id)}">Yêu cầu hoàn tiền</button><button class="mini-action" type="button" data-review-order="${esc(order.id)}">${order.rating ? `${order.rating} ★ · Sửa đánh giá` : "Đánh giá"}</button>` : order.status === "Yêu cầu hoàn tiền" ? `<small class="muted-cell">Chờ cửa hàng xử lý</small>` : order.rating ? `<small class="muted-cell">${order.rating} ★</small>` : `<small class="muted-cell">${String(order.status || "").startsWith("\u0110\u00E3 h\u1EE7y") ? "Đã hủy" : "Đã cập nhật"}</small>`}</td></tr>`;
  }).join("") || `<tr><td colspan="7"><div class="cart-orders-empty"><span class="cart-orders-empty-icon">${cartPageIcon("checklist")}</span><div><b>Ch&#432;a c&#243; &#273;&#417;n h&#224;ng n&#224;o</b><small>&#272;&#417;n h&#224;ng demo s&#7869; xu&#7845;t hi&#7879;n &#7903; &#273;&#226;y sau khi b&#7841;n &#273;&#7863;t mua.</small></div></div></td></tr>`;
  const rows = state.cart.length ? state.cart.map((item, i) => `
    <tr class="cart-table-row">
      <td class="cart-checkbox-cell"><input type="checkbox" data-cart-select="${i}" ${item.selected !== false ? "checked" : ""} aria-label="Ch&#7885;n ${esc(item.name)} &#273;&#7875; mua"></td>
      <td><span class="cart-order-code">CART-${String(i + 1).padStart(3, "0")}</span></td>
      <td><div class="cart-product-cell"><span class="cart-product-icon">${item.imageUrl && safeHttpsUrl(item.imageUrl) ? `<img src="${esc(item.imageUrl)}" alt="" loading="lazy">` : esc(item.icon || "\uD83D\uDECD\uFE0F")}</span><div><b>${esc(item.name)}</b><small class="table-sub">${esc(item.platformName || item.platform || "S\u1EA3n ph\u1EA9m demo")} &#183; ${esc(item.shop || "")}</small></div></div></td>
      <td>${money(item.price)}</td>
      <td><span class="cart-quantity-pill">${Number(item.qty) || 1}</span></td>
      <td><strong>${money(item.price * item.qty)}</strong></td>
      <td><button class="cart-remove-button" type="button" data-cart-remove="${i}" title="X&#243;a kh&#7887;i gi&#7887; h&#224;ng">${cartPageIcon("remove")}<span>X&#243;a</span></button></td>
    </tr>
  `).join("") : `<tr><td colspan="7"><div class="cart-empty-state"><div class="cart-empty-visual"><span class="cart-empty-basket">${cartPageIcon("cart")}</span><span class="cart-empty-gift">&#10022;</span><i class="cart-empty-spark spark-a">&#10022;</i><i class="cart-empty-spark spark-b">&#10023;</i></div><div class="cart-empty-copy"><b>Gi&#7887; h&#224;ng c&#7911;a b&#7841;n &#273;ang tr&#7889;ng!</b><p>H&#227;y quay l&#7841;i Shop &#273;&#7875; th&#234;m s&#7843;n ph&#7849;m nh&#233; &#128149;</p><button class="button button-primary cart-shop-now" type="button" data-go="shop">${cartPageIcon("bag")} &#272;i mua s&#7855;m ngay <span aria-hidden="true">&#8594;</span></button></div></div></td></tr>`;
  const checkoutAction = canCheckout
    ? `<button class="button button-primary" id="openSimulatedCheckoutButton" type="button">${cartPageIcon("bag")} Ti&#7871;p t&#7909;c mua (${selectedItems.length})</button><small>Ch&#7885;n &#273;&#7883;a ch&#7881; v&#224; ph&#432;&#417;ng th&#7913;c thanh to&#225;n m&#244; ph&#7887;ng &#7903; b&#432;&#7899;c ti&#7871;p theo.</small>`
    : state.cart.length
      ? `<p>${selectedItems.length ? "C&#225;c m&#243;n &#273;&#432;&#7907;c ch&#7885;n ph&#7843;i c&#249;ng thu&#7897;c m&#7897;t c&#7917;a h&#224;ng n&#7897;i b&#7897; ho&#7863;c l&#224; s&#7843;n ph&#7849;m s&#224;n &#273;&#227; li&#234;n k&#7871;t." : "Ch&#7885;n &#237;t nh&#7845;t m&#7897;t s&#7843;n ph&#7849;m &#273;&#7875; ti&#7871;p t&#7909;c mua."}</p>`
      : `<p>Th&#234;m s&#7843;n ph&#7849;m v&#224;o gi&#7887; &#273;&#7875; mua trong website.</p>`;
  return `<section class="cart-page-hero">
      <div class="cart-page-hero-copy"><span class="page-kicker">GI&#7886; H&#192;NG / &#272;&#416;N MUA</span><h1>Gi&#7887; h&#224;ng c&#7911;a b&#7841;n <span class="cart-hero-heart" aria-hidden="true">&#9825;</span></h1><p>Ki&#7875;m tra s&#7843;n ph&#7849;m c&#7911;a b&#7841;n v&#224; ti&#7871;n h&#224;nh thanh to&#225;n ngay nh&#233;!</p><button type="button" class="cart-hero-shop-link" data-go="shop">Ti&#7871;p t&#7909;c mua s&#7855;m <span aria-hidden="true">&#8594;</span></button></div>
      <div class="cart-page-hero-art" aria-hidden="true"><span class="cart-hero-percent">%</span><span class="cart-hero-spark">&#10023;</span><img src="assets/marketplaces/02_shopping_cart.png" alt="" fetchpriority="high"></div>
    </section>
    <section class="panel table-panel cart-products-panel">
      <div class="panel-heading table-panel-heading cart-panel-heading"><span class="cart-section-icon cart-icon-pink">${cartPageIcon("cart")}</span><div class="cart-panel-title"><h2>S&#7843;n ph&#7849;m &#273;&#227; th&#234;m</h2><p>${cartItemCount()} s&#7843;n ph&#7849;m trong gi&#7887; h&#224;ng</p></div></div>
      <div class="table-wrap"><table class="data-table cart-data-table"><thead><tr><th class="cart-checkbox-cell"><label class="cart-head-select"><input type="checkbox" id="cartSelectAll" ${allSelected ? "checked" : ""} ${state.cart.length ? "" : "disabled"} aria-label="Ch&#7885;n t&#7845;t c&#7843;"></label></th><th>M&#195;</th><th>S&#7842;N PH&#7848;M</th><th>&#272;&#416;N GI&#193;</th><th>S&#7888; L&#431;&#7906;NG</th><th>TH&#192;NH TI&#7872;N</th><th>THAO T&#193;C</th></tr></thead><tbody>${rows}</tbody></table></div>
    </section>
    <section class="panel cart-total-panel cart-total-summary">
      <div class="cart-total-main"><span class="cart-section-icon cart-icon-coin">${cartPageIcon("money")}</span><div class="cart-total-copy"><b>T&#7893;ng ti&#7873;n t&#7841;m t&#237;nh</b><small>Voucher s&#224;n ch&#7881; d&#249;ng cho s&#7843;n ph&#7849;m &#273;&#250;ng n&#7873;n t&#7843;ng.</small></div><strong>${money(pricing.subtotal)}</strong></div>
      ${state.savedVouchers.length ? `<label class="cart-voucher-select">Voucher mô phỏng<select id="cartVoucherSelect" aria-label="Chọn voucher để áp dụng"><option value="">Không dùng voucher</option>${state.savedVouchers.map(id => {
        const voucher = voucherById(id);
        if (!voucher) return "";
        const check = cartVoucherPricing(selectedItems, voucher.id);
        return `<option value="${esc(voucher.id)}" ${state.appliedVoucherId === voucher.id ? "selected" : ""} ${check.reason ? "disabled" : ""}>${esc(voucher.name)} · ${esc(voucher.code)} · ${esc(voucher.label)}${check.reason ? ` — ${esc(check.reason)}` : ""}</option>`;
      }).join("")}</select></label>` : `<div class="cart-voucher-empty"><span>Bạn chưa lưu voucher nào.</span><button class="text-button" type="button" data-go="offers">Xem ưu đãi demo</button></div>`}
      ${pricing.discount ? `<div class="cart-voucher-discount"><span>Voucher ${esc(pricing.voucher.code)}</span><strong>−${money(pricing.discount)}</strong></div>` : state.appliedVoucherId && pricing.reason ? `<p class="cart-voucher-warning">${esc(pricing.reason)} Chọn lại sản phẩm hoặc voucher khác.</p>` : ""}
      <div class="cart-total-final"><span>Tổng thanh toán mô phỏng</span><strong>${money(total)}</strong></div>
      <div class="cart-checkout-row"><div class="demo-checkout-action">${checkoutAction}</div><p>Đơn hàng và thanh toán chỉ được mô phỏng trong website; không trừ tiền thật. Voucher demo chỉ giảm giá trong ứng dụng, đơn không được gửi sang sàn bên ngoài.</p></div>
    </section>
    <section class="panel table-panel cart-history-panel"><div class="panel-heading table-panel-heading cart-panel-heading"><span class="cart-section-icon cart-icon-truck">${cartPageIcon("truck")}</span><div class="cart-panel-title"><h2>L&#7883;ch s&#7917; &#273;&#417;n h&#224;ng demo</h2><p>&#272;&#417;n mua v&#224; tr&#7841;ng th&#225;i thanh to&#225;n &#273;&#432;&#7907;c l&#432;u trong website.</p></div></div><div class="table-wrap"><table class="data-table cart-data-table cart-history-table"><thead><tr><th>M&#195; &#272;&#416;N</th><th>S&#7842;N PH&#7848;M / NG&#431;&#7900;I B&#193;N</th><th>T&#7892;NG TI&#7872;N</th><th>NG&#192;Y T&#7840;O</th><th>TR&#7840;NG TH&#193;I</th><th>THANH TO&#193;N</th><th>THAO T&#193;C</th></tr></thead><tbody>${previousOrders}</tbody></table></div></section>`;
}

function linkCheckPage() {
  return `${heading("AN TOÀN MUA SẮM", "Kiểm tra đường link trước khi mua", "Dán đường link sản phẩm người khác gửi để kiểm tra một số dấu hiệu rủi ro trong địa chỉ.")}
    <section class="panel link-check-panel"><div class="link-check-intro"><div class="link-shield">⬡</div><div><h2>AI Link Security Checker</h2><p>Kiểm tra cấu trúc URL, giao thức và một số dấu hiệu đáng ngờ. Không tự động mở đường link.</p></div></div>
      <form id="linkCheckForm"><label for="productLinkInput">Đường link bạn nhận được</label><div class="link-input-row"><input id="productLinkInput" type="text" maxlength="2048" placeholder="https://..." required><button class="button button-primary" type="submit">Kiểm tra link</button></div></form>
      <div id="linkCheckResult" class="link-result" aria-live="polite"></div>
      <p class="muted-note">Kết quả chỉ là sàng lọc sơ bộ từ cấu trúc URL. Muốn xác minh danh tiếng website và cảnh báo lừa đảo theo dữ liệu cập nhật cần kết nối dịch vụ bảo mật phía máy chủ.</p>
    </section>
    ${state.linkHistory.length ? `<section class="panel history-panel"><div class="panel-heading"><div><h2>Lịch sử kiểm tra gần đây</h2><p>Các đường link đã kiểm tra trong phiên này</p></div></div>${state.linkHistory.slice(0,5).map(item => `<div class="list-row"><span class="list-icon ${item.level === "normal" ? "refund" : "spend"}">${item.level === "normal" ? "✓" : "!"}</span><div class="list-main"><b>${esc(item.host)}</b><small>${esc(item.title)}</small></div><span class="status-chip ${item.level}">${item.level === "normal" ? "Ít dấu hiệu" : "Cần chú ý"}</span></div>`).join("")}</section>` : ""}`;
}

function productProfit(product) { return product.salePrice - product.costPrice; }
function sellerTotalCosts() { return state.seller.costOfGoods + state.seller.operatingCosts; }
function sellerProfit() { return state.seller.monthlyRevenue - sellerTotalCosts(); }

function sellerOverview() {
  const s = state.seller;
  const profit = sellerProfit();
  const soldTotal = s.orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
  const inventoryAttention = s.products.map(product => ({ product, assessment: inventoryAssessment(product, Number(s.inventoryPeriod) || 30) })).filter(item => item.assessment.level !== "healthy");
  return `<section class="dashboard-hero seller-hero-banner seller-overview-hero"><div class="dashboard-hero-copy"><span class="hero-kicker"><i></i> KH\u00d4NG GIAN NG\u01af\u1edcI B\u00c1N <b>\u2726</b></span><h1>C\u1eeda h\u00e0ng c\u1ee7a b\u1ea1n,<br>ph\u00e1t tri\u1ec3n m\u1ed7i ng\u00e0y.</h1><p>Trao \u0111\u1ed5i s\u1edbm h\u01a1n. B\u00e1n t\u1ed1t h\u01a1n. K\u1ebft n\u1ed1i m\u1ea1nh m\u1ebd h\u01a1n.</p><div class="seller-hero-actions"><button class="hero-cta" type="button" data-go="inventory">${statIconMarkup("shoppingBag")} Qu\u1ea3n l\u00fd h\u00e0ng h\u00f3a <span>\u2192</span></button><button class="seller-hero-secondary" type="button" data-go="insights"><span>\u25b6</span> Kh\u00e1m ph\u00e1 t\u00ednh n\u0103ng</button></div></div><div class="dashboard-hero-art seller-hero-art" aria-hidden="true"><img class="seller-hero-art-image" src="assets/marketplaces/C%E1%BB%ADa%20h%C3%A0ng%20m%C6%A1%20m%E1%BB%99ng%20b%E1%BB%A9t%20ph%C3%A1_canvas.png" alt="" loading="eager"></div></section>
    <div class="stats-grid seller-stats">${statCard("Doanh thu b\u00e1n h\u00e0ng", money(s.monthlyRevenue), "T\u1ed5ng ti\u1ec1n h\u00e0ng \u0111\u00e3 b\u00e1n trong k\u1ef3", "shoppingBag", "", "", [], "pink")}${statCard("\u0110\u01a1n h\u00e0ng \u0111\u00e3 b\u00e1n", money(soldTotal), `${s.orders.length} \u0111\u01a1n h\u00e0ng trong danh s\u00e1ch`, "orders", "", "", [], "lilac")}${statCard("L\u1ee3i nhu\u1eadn \u01b0\u1edbc t\u00ednh", money(profit), "Doanh thu tr\u1eeb t\u1ed5ng chi ph\u00ed", "wallet", profit >= 0 ? "positive-text" : "warning-text", "", [], profit >= 0 ? "green" : "amber")}${statCard("S\u1ea3n ph\u1ea9m t\u1ed3n kho", String(s.products.length), `C\u00f2n h\u00e0ng trong ${s.products.filter(product => Number(product.stock) > 0).length} m\u1eb7t h\u00e0ng`, "inventory", "", "", [], "blue")}</div>
    <div class="seller-dashboard-grid seller-overview-grid"><section class="panel"><div class="panel-heading"><div><h2>H\u00e0ng h\u00f3a c\u1ea7n ch\u00fa \u00fd</h2><p>M\u1ed9t s\u1ed1 h\u00e0ng s\u1eafp h\u1ebft ho\u1eb7c c\u00f3 d\u1ea5u hi\u1ec7u b\u00e1n ch\u1eadm</p></div><button class="text-button" data-go="inventory">Xem danh m\u1ee5c \u2192</button></div>${inventoryAttention.length ? `<div class="simple-list">${inventoryAttention.slice(0,4).map(({product,assessment})=>`<div class="list-row"><span class="seller-list-icon">${statIconMarkup("inventory")}</span><div class="list-main"><b>${esc(product.name)}</b><small>${esc(product.sku)} ? C\u00f2n ${product.stock} s\u1ea3n ph\u1ea9m</small></div><span class="status-chip ${assessment.level === "watch" ? "warning" : "low-stock"}">${esc(assessment.status)}</span></div>`).join("")}</div>`:`<div class="empty-state">T\u1ed3n kho \u0111ang \u1edf m\u1ee9c \u1ed5n \u0111\u1ecbnh.</div>`}</section><section class="panel"><div class="panel-heading"><div><h2>\u0110\u01a1n h\u00e0ng m\u1edbi</h2><p>Nh\u1eefng \u0111\u01a1n c\u1eeda h\u00e0ng v\u1eeba \u0111\u1eb7t</p></div><button class="text-button" data-go="orders">T\u1ea5t c\u1ea3 \u2192</button></div><div class="simple-list">${s.orders.slice(0,3).map(order=>`<div class="list-row"><span class="seller-list-icon order">${statIconMarkup("orders")}</span><div class="list-main"><b>${esc(order.id)} ? ${esc(order.customer)}</b><small>T\u1ed5ng ti\u1ec1n: ${money(order.total)} ? ${esc(order.date)}</small></div><span class="status-chip ${order.status === "Ch\u1edd x\u1eed l\u00fd" ? "pending" : "normal"}">${esc(order.status)}</span></div>`).join("")}</div></section></div>`;
}
function sellerInsightsPage() {
  const data = state.seller.marketInsights || structuredClone(defaultState.seller.marketInsights);
  const categories = data.categories || [];
  const brands = (data.brands || []).slice().sort((a, b) => b.orders - a.orders).slice(0, 5);
  const recommendations = data.recommendations || [];
  const messages = Array.isArray(state.seller.insightMessages) ? state.seller.insightMessages : [];
  const topCategory = [...categories].sort((a, b) => b.share - a.share)[0];
  const topBrand = brands[0];
  const growthCategory = [...categories].sort((a, b) => b.change - a.change)[0];
  let donutStart = 0;
  const donutColors = ["#ed2695", "#9745f5", "#bd54ec", "#d67ae9", "#7849ef"];
  const donutStops = categories.map((item, index) => {
    const start = donutStart;
    donutStart += Math.max(0, Number(item.share) || 0);
    return `${donutColors[index % donutColors.length]} ${start}% ${donutStart}%`;
  }).join(", ");
  const messageMarkup = messages.map(item => `
    <div class="chat-message ${item.from === "user" ? "user" : "assistant"}">
      ${esc(item.text)}
      <small>${item.from === "user" ? "B\u1ea1n" : "Tr\u1ee3 l\u00fd ph\u00e2n t\u00edch th\u1ecb tr\u01b0\u1eddng"}</small>
    </div>
  `).join("");
  const totalSignals = categories.reduce((sum, item) => sum + (Number(item.orders) || 0), 0);
  const leadingGrowth = Number(growthCategory?.change) || 0;
  const recommendation = recommendations[0];
  const brandBars = brands.map((brand, index) => `<i style="--bar-height:${Math.max(24, Math.min(100, Number(brand.orders) / Math.max(1, Number(topBrand?.orders)) * 100))}%;--bar-index:${index}"></i>`).join("");

  return `<section class="seller-insights-hero">
      <div class="seller-insights-hero-copy"><span class="seller-insights-kicker">AI SELLER INTELLIGENCE</span><h1>Tr\u1ee3 l\u00fd ph\u00e2n t\u00edch <em>th\u1ecb tr\u01b0\u1eddng</em></h1><p>Hi\u1ec3u r\u00f5 th\u1ecb tr\u01b0\u1eddng, th\u00f4ng minh h\u01a1n trong kinh doanh.</p><div class="seller-insights-callout"><span class="insights-bulb">\u2726</span><span>Ph\u00e2n t\u00edch d\u1eef li\u1ec7u b\u00e1n h\u00e0ng, xu h\u01b0\u1edbng th\u1ecb tr\u01b0\u1eddng v\u00e0 \u0111\u1ec1 xu\u1ea5t chi\u1ebfn l\u01b0\u1ee3c kinh doanh hi\u1ec7u qu\u1ea3.</span><b>D\u1eef li\u1ec7u minh h\u1ecda</b></div></div>
    </section>
    <div class="insight-data-notice"><span>i</span><div><b>Ph\u1ea1m vi d\u1eef li\u1ec7u hi\u1ec7n t\u1ea1i</b><p>C\u00e1c ch\u1ec9 s\u1ed1 l\u00e0 d\u1eef li\u1ec7u m\u1eabu \u0111\u1ec3 minh h\u1ecda. H\u1ec7 th\u1ed1ng ch\u01b0a k\u1ebft n\u1ed1i d\u1eef li\u1ec7u th\u1ecb tr\u01b0\u1eddng tr\u1ef1c ti\u1ebfp t\u1eeb c\u00e1c s\u00e0n.</p></div></div>
    <div class="stats-grid seller-insight-stats seller-insight-kpis">
      ${statCard("T\u00edn hi\u1ec7u t\u00ecm ki\u1ebfm", String(totalSignals), "T\u1ed5ng l\u01b0\u1ee3t quan t\u00e2m trong m\u1eabu", "shoppingBag", "", "", [], "pink")}
      ${statCard("Danh m\u1ee5c d\u1eabn \u0111\u1ea7u", topCategory ? `${topCategory.share}%` : "0%", topCategory?.name || "Ch\u01b0a c\u00f3 d\u1eef li\u1ec7u", "sparkle", "", "", [], "lilac")}
      ${statCard("Th\u01b0\u01a1ng hi\u1ec7u quan t\u00e2m", String(topBrand?.orders || 0), topBrand?.name || "Ch\u01b0a c\u00f3 d\u1eef li\u1ec7u", "trend", "", "", [], "green")}
      ${statCard("T\u0103ng tr\u01b0\u1edfng cao nh\u1ea5t", `${leadingGrowth > 0 ? "+" : ""}${leadingGrowth}%`, growthCategory?.name || "Ch\u01b0a c\u00f3 d\u1eef li\u1ec7u", "percent", leadingGrowth >= 0 ? "positive-text" : "warning-text", "", [], "orange")}
    </div>
    <div class="seller-insight-grid seller-insight-showcase">
      <section class="panel insight-panel insight-demand-panel"><div class="panel-heading"><div><h2>Kh\u00e1ch h\u00e0ng quan t\u00e2m l\u0129nh v\u1ef1c n\u00e0o?</h2><p>T\u1ef7 tr\u1ecdng nhu c\u1ea7u t\u00ecm ki\u1ebfm theo danh m\u1ee5c s\u1ea3n ph\u1ea9m</p></div><select aria-label="Kho\u1ea3ng th\u1eddi gian"><option>7 ng\u00e0y</option><option>Th\u00e1ng n\u00e0y</option><option>T\u1ea5t c\u1ea3</option></select></div>
        <div class="insight-demand-content"><div class="insight-donut-wrap"><div class="insight-donut" style="--insight-donut:conic-gradient(${donutStops})"><div><strong>${topCategory ? `${Number(topCategory.share)}%` : "0%"}</strong><span>${esc(topCategory?.name || "Ch\u01b0a c\u00f3 d\u1eef li\u1ec7u")}</span></div></div></div>
          <div class="insight-category-list">${categories.map((item, index) => `<div class="insight-category-row"><span class="insight-category-swatch" style="--swatch:${donutColors[index % donutColors.length]}"></span><span class="insight-category-name">${esc(item.name)}</span><strong>${Number(item.share)}%</strong></div>`).join("")}</div>
        </div>
      </section>
      <section class="panel insight-panel insight-brand-panel"><div class="panel-heading"><div><h2>Th\u01b0\u01a1ng hi\u1ec7u \u0111\u01b0\u1ee3c quan t\u00e2m</h2><p>Top 5 th\u01b0\u01a1ng hi\u1ec7u c\u00f3 l\u01b0\u1ee3ng t\u00ecm ki\u1ebfm cao nh\u1ea5t</p></div><select aria-label="Kho\u1ea3ng th\u1eddi gian"><option>Th\u00e1ng n\u00e0y</option><option>7 ng\u00e0y</option><option>T\u1ea5t c\u1ea3</option></select></div>
        <div class="insight-brand-content"><div class="insight-brand-list">${brands.map((brand, index) => `<div class="insight-brand-row"><span class="insight-brand-rank">${index + 1}</span><span class="insight-brand-mark">${esc(brand.name.slice(0, 1))}</span><div class="insight-brand-copy"><b>${esc(brand.name)}</b><small>${Number(brand.orders)} l\u01b0\u1ee3t quan t\u00e2m m\u1eabu</small></div><span class="insight-brand-growth ${brand.change >= 0 ? "positive" : "negative"}">${brand.change >= 0 ? "+" : ""}${Number(brand.change)}%</span></div>`).join("")}</div><div class="insight-brand-art" aria-hidden="true"><span class="insight-brand-orbit">${statIconMarkup("trend")}</span><div class="insight-brand-bars">${brandBars}</div><span class="insight-brand-arrow">\u2197</span></div></div>
      </section>
    </div>
    <section class="panel insight-recommendation-bar"><span class="insight-recommendation-spark">\u2726</span><div><h2>G\u1ee3i \u00fd h\u00e0nh \u0111\u1ed9ng cho c\u1eeda h\u00e0ng</h2><p>${recommendation ? esc(recommendation.title) + " \u2014 " + esc(recommendation.action) : "D\u1ef1a tr\u00ean d\u1eef li\u1ec7u ph\u00e2n t\u00edch, \u0111\u00e2y l\u00e0 nh\u1eefng g\u1ee3i \u00fd gi\u00fap b\u1ea1n t\u0103ng tr\u01b0\u1edfng doanh thu."}</p></div><button type="button" class="text-button" data-insight-prompt="G\u1ee3i \u00fd k\u1ebf ho\u1ea1ch h\u00e0nh \u0111\u1ed9ng cho c\u1eeda h\u00e0ng d\u1ef1a tr\u00ean xu h\u01b0\u1edbng m\u1eabu.">Xem chi ti\u1ebft \u2192</button></section>
    ${recommendations.length ? `<section class="panel insight-recommendations"><div class="panel-heading"><div><h2>G\u1ee3i \u00fd c\u1ea7n xem x\u00e9t</h2><p>Tham kh\u1ea3o tr\u01b0\u1edbc khi quy\u1ebft \u0111\u1ecbnh nh\u1eadp th\u00eam ho\u1eb7c thay \u0111\u1ed5i danh m\u1ee5c</p></div><span class="status-chip pending">D\u1eef li\u1ec7u m\u1eabu</span></div><div class="insight-recommendation-grid">${recommendations.map(item => `<article class="insight-recommendation-card ${esc(item.type)}"><span class="insight-action-tag ${esc(item.type)}">${esc(item.action)}</span><h3>${esc(item.title)}</h3><p class="insight-rec-category">${esc(item.category)} \u00b7 ${esc(item.brand)}</p><p class="insight-rec-reason">${esc(item.reason)}</p><button type="button" class="text-button" data-insight-prompt="Ph\u00e2n t\u00edch k\u1ef9 h\u01a1n v\u1ec1 ${esc(item.title)}: n\u00ean nh\u1eadp, ph\u00e1t tri\u1ec3n hay ti\u1ebfp t\u1ee5c kinh doanh?">H\u1ecfi AI v\u1ec1 \u0111\u1ec1 xu\u1ea5t n\u00e0y \u2192</button></article>`).join("")}</div></section>` : ""}
    <section class="panel seller-insight-chat-panel"><div class="assistant-heading"><div class="assistant-avatar">\u2726</div><div><b>AI Market Assistant</b><small>Tr\u1ee3 l\u00fd t\u01b0 v\u1ea5n nh\u1eadp h\u00e0ng v\u00e0 danh m\u1ee5c kinh doanh</small></div><button class="clear-chat-button seller-insight-clear-button" id="clearSellerInsightHistoryButton" type="button" title="X\u00f3a l\u1ecbch s\u1eed tr\u00f2 chuy\u1ec7n" aria-label="X\u00f3a l\u1ecbch s\u1eed chat">X\u00f3a l\u1ecbch s\u1eed</button><span class="online-tag">AI \u00b7 D\u1eee LI\u1ec6U M\u1eaaU</span></div>
      <div class="chat-messages seller-insight-messages" id="sellerInsightMessages">${messageMarkup}</div><div class="prompt-chips"><button type="button" data-insight-prompt="Nh\u00f3m h\u00e0ng n\u00e0o \u0111ang c\u00f3 nhu c\u1ea7u cao nh\u1ea5t?">Nh\u00f3m h\u00e0ng n\u00e0o \u0111ang t\u0103ng?</button><button type="button" data-insight-prompt="Th\u01b0\u01a1ng hi\u1ec7u n\u00e0o n\u00ean c\u00e2n nh\u1eafc nh\u1eadp th\u00eam?">Th\u01b0\u01a1ng hi\u1ec7u n\u00ean nh\u1eadp?</button><button type="button" data-insight-prompt="M\u1eb7t h\u00e0ng n\u00e0o n\u00ean c\u00e2n nh\u1eafc ng\u1eebng b\u00e1n?">M\u1eb7t h\u00e0ng n\u00ean r\u00e0 so\u00e1t?</button><button type="button" data-insight-prompt="G\u1ee3i \u00fd k\u1ebf ho\u1ea1ch nh\u1eadp h\u00e0ng cho c\u1eeda h\u00e0ng nh\u1ecf v\u1edbi v\u1ed1n h\u1ea1n ch\u1ebf.">G\u1ee3i \u00fd k\u1ebf ho\u1ea1ch nh\u1eadp h\u00e0ng</button></div>
      <form class="chat-composer" id="sellerInsightChatForm"><input id="sellerInsightChatInput" type="text" placeholder="H\u1ecfi v\u1ec1 xu h\u01b0\u1edbng mua h\u00e0ng, th\u01b0\u01a1ng hi\u1ec7u ho\u1eb7c nh\u1eadp h\u00e0ng..." autocomplete="off" required><button class="button button-primary" type="submit">G\u1eedi</button></form>
      <p class="muted-note">Tr\u1ee3 l\u00fd AI c\u00f3 th\u1ec3 ph\u00e2n t\u00edch s\u1ed1 li\u1ec7u c\u1eeda h\u00e0ng \u0111\u00e3 t\u1ed5ng h\u1ee3p; c\u00e1c ch\u1ec9 s\u1ed1 th\u1ecb tr\u01b0\u1eddng tr\u00ean trang v\u1eabn l\u00e0 d\u1eef li\u1ec7u minh h\u1ecda, kh\u00f4ng ph\u1ea3i d\u1eef li\u1ec7u tr\u1ef1c ti\u1ebfp t\u1eeb c\u00e1c s\u00e0n.</p>
    </section>`;
}

function inventoryAssessment(product, periodDays = 30) {
  const stock = Math.max(0, Number(product.stock) || 0);
  const soldInPeriod = Math.max(0, Number(product.salesByPeriod?.[periodDays]) || 0);
  const averageDailySales = soldInPeriod / periodDays;
  const coverageDays = averageDailySales > 0 ? stock / averageDailySales : Infinity;
  const stockAgeDays = inventoryDaysSince(product.lastRestockedAt) ?? 0;
  const daysSinceLastSale = inventoryDaysSince(product.lastSoldAt);
  const lowStockThreshold = Number(product.lowStockThreshold ?? 8);

  let level = "healthy";
  let status = "Ổn định";
  let recommendation = "Tốc độ bán và lượng tồn hiện tại đang tương đối cân đối.";

  if (stock <= 0) {
    level = "empty";
    status = "Đã hết hàng";
    recommendation = "Kiểm tra nhu cầu và cân nhắc nhập lại để tránh bỏ lỡ đơn hàng.";
  } else if (stock <= lowStockThreshold || (soldInPeriod > 0 && coverageDays <= 7)) {
    level = "low";
    status = "Sắp hết hàng";
    recommendation = "Tốc độ bán có thể khiến cửa hàng hết hàng trong thời gian ngắn. Nên kiểm tra kế hoạch nhập bổ sung.";
  } else if ((soldInPeriod === 0 && stockAgeDays >= 30) || (coverageDays >= 60 && stockAgeDays >= 30)) {
    level = "risk";
    status = "Tồn lâu, cần xử lý";
    recommendation = "Lượng tồn đang cao so với tốc độ bán. Nên hạn chế nhập thêm, xem xét ưu đãi/combo hoặc điều chỉnh danh mục.";
  } else if (coverageDays >= 30 || (stockAgeDays >= 45 && daysSinceLastSale !== null && daysSinceLastSale >= 21)) {
    level = "watch";
    status = "Nên theo dõi";
    recommendation = "Theo dõi thêm tốc độ bán. Cân nhắc giảm lượng nhập ở đợt kế tiếp nếu nhu cầu không tăng.";
  }

  return {
    level, status, recommendation, stockAgeDays, daysSinceLastSale,
    soldInPeriod, averageDailySales, coverageDays
  };
}

function sellerInsightReply(query) {
  const q = String(query || "").toLocaleLowerCase("vi");
  const insights = state.seller?.marketInsights || defaultState.seller.marketInsights;
  const categories = Array.isArray(insights.categories) ? insights.categories : [];
  const brands = Array.isArray(insights.brands) ? insights.brands : [];
  const recommendations = Array.isArray(insights.recommendations) ? insights.recommendations : [];
  const products = Array.isArray(state.seller?.products) ? state.seller.products : [];

  if (/thương hiệu|hãng|brand/.test(q) && brands.length) {
    const top = [...brands].sort((a, b) => (Number(b.orders) || 0) - (Number(a.orders) || 0)).slice(0, 3);
    return `Trong dữ liệu mẫu của shop, các thương hiệu nổi bật là ${top.map(item => `${item.name} (${item.orders} đơn mẫu)`).join(", ")}. Hãy xem thêm lợi nhuận, tồn kho và nguồn cung trước khi nhập hàng; đây không phải xếp hạng thị trường thực tế.`;
  }

  if (/nhóm hàng|lĩnh vực|danh mục|category|nhu cầu|tăng/.test(q) && categories.length) {
    const top = [...categories].sort((a, b) => (Number(b.share) || 0) - (Number(a.share) || 0)).slice(0, 3);
    return `Theo bộ dữ liệu mẫu, các nhóm hàng có tỷ trọng đơn cao là ${top.map(item => `${item.name} (${item.share}%, biến động ${Number(item.change) >= 0 ? "+" : ""}${item.change}%)`).join(", ")}. Hãy đối chiếu với doanh số và tồn kho thực của shop trước khi quyết định.`;
  }

  if (/ngừng bán|dừng bán|rà soát|thanh lý|tồn kho/.test(q)) {
    const review = recommendations.filter(item => item.type === "review");
    const lowStock = products.filter(item => Number(item.stock) <= Number(item.lowStockThreshold ?? 8));
    if (review.length) return `Trong danh sách mẫu, nên xem xét lại: ${review.map(item => `${item.title} (${item.category})`).join(", ")}. Trước khi dừng bán, hãy kiểm tra tốc độ bán, lợi nhuận, tồn kho và tỷ lệ hoàn hàng.`;
    if (lowStock.length) return `Các sản phẩm của shop có thể sắp hết hàng: ${lowStock.slice(0, 5).map(item => `${item.name} (còn ${item.stock})`).join(", ")}. Hãy đối chiếu nhu cầu và thời gian nhập hàng trước khi đặt thêm.`;
  }

  if (/nhập hàng|nhập thêm|vốn|phát triển/.test(q)) {
    const grow = [...categories].sort((a, b) => (Number(b.change) || 0) - (Number(a.change) || 0)).slice(0, 2);
    const hint = grow.length ? ` Dữ liệu mẫu ghi nhận ${grow.map(item => `${item.name} (${Number(item.change) >= 0 ? "+" : ""}${item.change}%)`).join(" và ")} có biến động cao.` : "";
    return `Nên thử lô nhỏ, giới hạn vốn cho mỗi nhóm, rồi đo tốc độ bán và biên lợi nhuận trước khi nhập thêm.${hint} Các chỉ số thị trường trên trang là dữ liệu minh họa.`;
  }

  return "Mình có thể phân tích nhóm hàng, thương hiệu, tồn kho hoặc kế hoạch nhập hàng. Lưu ý: các chỉ số thị trường hiện là dữ liệu mẫu.";
}

function inventoryPage() {
  const products = state.seller.products;
  const periodDays = [30, 60, 90].includes(Number(state.seller.inventoryPeriod)) ? Number(state.seller.inventoryPeriod) : 30;
  const totalProducts = products.length;
  const totalImported = products.reduce((sum, p) => sum + p.qtyImported, 0);
  const totalSold = products.reduce((sum, p) => sum + p.qtySold, 0);
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const assessed = products.map(p => ({ product: p, assessment: inventoryAssessment(p, periodDays) }));
  const concerns = assessed.filter(item => ["empty", "low", "risk", "watch"].includes(item.assessment.level)).length;
  const riskCount = assessed.filter(item => ["empty", "low", "risk"].includes(item.assessment.level)).length;
  const periodLabel = `${periodDays} ngày gần nhất`;

  const rating = products.length ? (products.reduce((sum, product) => sum + (Number(product.rating) || 4.8), 0) / products.length).toFixed(1) : "?";
  return `<section class="inventory-hero"><div class="inventory-hero-copy"><span class="inventory-hero-kicker">\u25c8 &nbsp; QU\u1ea2N L\u00dd C\u1eecA H\u00c0NG</span><h1>Danh m\u1ee5c <em>h\u00e0ng h\u00f3a</em></h1><p>Theo d\u00f5i h\u00e0ng nh\u1eadp, s\u1ed1 \u0111\u00e3 b\u00e1n, h\u00e0ng c\u00f2n l\u1ea1i v\u00e0 m\u1ee9c \u0111\u1ed9 ti\u00eau th\u1ee5 chuy\u00ean s\u00e2u.</p><div class="inventory-hero-metrics"><span><b>${statIconMarkup("shoppingBag")}</b><strong>${new Set(products.map(product => product.category)).size} danh m\u1ee5c<small>T\u1ed5ng s\u1ed1 danh m\u1ee5c</small></strong></span><span><b>${statIconMarkup("inventory")}</b><strong>${totalProducts} s\u1ea3n ph\u1ea9m<small>T\u1ed5ng s\u1ed1 s\u1ea3n ph\u1ea9m</small></strong></span><span><b>${statIconMarkup("trend")}</b><strong>${totalSold} s\u1ea3n ph\u1ea9m b\u00e1n<small>S\u1ea3n ph\u1ea9m \u0111\u00e3 b\u00e1n</small></strong></span><span><b>\u2605</b><strong>${rating}/5<small>\u0110\u00e1nh gi\u00e1 TB</small></strong></span></div></div><button class="button button-primary inventory-hero-add" id="toggleProductForm">+ Th\u00eam m\u1eb7t h\u00e0ng h\u00f3a</button></section>
    <div class="inventory-summary inventory-summary-expanded"><span><b>${totalProducts}</b> s\u1ea3n ph\u1ea9m</span><span><b>${totalImported.toLocaleString("vi-VN")}</b> t\u1ed5ng s\u1ed1 \u0111\u00e3 nh\u1eadp</span><span><b>${totalSold.toLocaleString("vi-VN")}</b> t\u1ed5ng s\u1ed1 \u0111\u00e3 b\u00e1n</span><span><b>${totalStock.toLocaleString("vi-VN")}</b> s\u1ed1 l\u01b0\u1ee3ng c\u00f2n l\u1ea1i</span><span class="${riskCount ? "inventory-summary-alert" : ""}"><b>${concerns}</b> m\u1eb7t h\u00e0ng c\u1ea7n ch\u00fa \u00fd</span></div>
    <section class="inventory-tip"><span>${statIconMarkup("sparkle")}</span><div><b>G\u1ee3i \u00fd hay</b><small>B\u1ea1n n\u00ean c\u1eadp nh\u1eadt th\u00eam m\u00f4 t\u1ea3 v\u00e0 h\u00ecnh \u1ea3nh s\u1ea3n ph\u1ea9m \u0111\u1ec3 t\u0103ng t\u1ef7 l\u1ec7 chuy\u1ec3n \u0111\u1ed5i.</small></div></section>
    ${state.showProductForm ? productFormMarkup() : ""}
    <section class="panel inventory-insight-note">
      <div class="inventory-note-icon">◎</div>
      <div><b>Đánh giá tồn kho dựa trên tốc độ bán</b><p>Hệ thống so sánh lượng còn lại với số bán trong ${periodLabel.toLowerCase()}, đồng thời xem số ngày từ lần nhập gần nhất. Hàng có độ phủ tồn kho quá dài sẽ được đánh dấu để bạn cân nhắc giảm nhập, khuyến mãi hoặc điều chỉnh danh mục.</p></div>
    </section>
    <section class="panel table-panel inventory-table-panel">
      <div class="panel-heading table-panel-heading inventory-table-heading">
        <div><h2>Hàng hóa của cửa hàng</h2><p>Số còn lại = tổng số nhập − tổng số đã bán. Có thể nhập thêm hàng cho từng mặt hàng.</p></div>
        <div class="inventory-table-tools"><select id="inventoryPeriodSelect" class="inventory-period-select" aria-label="Chu kỳ đánh giá tồn kho"><option value="30" ${periodDays === 30 ? "selected" : ""}>30 ngày</option><option value="60" ${periodDays === 60 ? "selected" : ""}>60 ngày</option><option value="90" ${periodDays === 90 ? "selected" : ""}>90 ngày</option></select><input class="table-search" id="inventorySearch" placeholder="Tìm tên hoặc mã hàng..."></div>
      </div>
      <div class="table-wrap"><table class="data-table inventory-table"><thead><tr><th>MẶT HÀNG / GIÁ</th><th>TỔNG NHẬP</th><th>ĐÃ BÁN</th><th>CÒN LẠI</th><th>BÁN TRONG ${periodDays} NGÀY</th><th>ĐỘ TUỔI TỒN</th><th>ĐÁNH GIÁ TỒN KHO</th><th>THAO TÁC</th></tr></thead><tbody id="inventoryRows">${products.map(p => productRow(p, periodDays)).join("")}</tbody></table></div>
    </section>
    <p class="inventory-footnote">Lưu ý: Số liệu trong bản demo là dữ liệu mẫu hoặc do người bán nhập. Độ tuổi tồn kho được ước tính từ lần nhập gần nhất, chưa theo dõi từng lô hàng FIFO; đánh giá chỉ mang tính tham khảo.</p>`;
}

function productFormMarkup(product = null) {
  const editing = Boolean(product);
  const sales = product?.salesByPeriod || { 30: 0, 60: 0, 90: 0 };
  return `<section class="panel product-form-panel"><div class="panel-heading"><div><h2>${editing ? "Chỉnh sửa mặt hàng" : "Thêm mặt hàng mới"}</h2><p>Nhập tổng lượng hàng đã nhập và đã bán để hệ thống tự tính số lượng còn lại</p></div>${editing ? `<button class="text-button" type="button" data-cancel-edit>Đóng ×</button>` : ""}</div>
    <form id="${editing ? "editProductForm" : "addProductForm"}" data-product-id="${editing ? product.id : ""}" class="product-form-grid inventory-product-form">
      <label>Tên mặt hàng<input name="name" required maxlength="80" value="${editing ? esc(product.name) : ""}" placeholder="Ví dụ: Bình giữ nhiệt"></label>
      <label>Danh mục<input name="category" required maxlength="60" value="${editing ? esc(product.category) : ""}" placeholder="Ví dụ: Đồ gia dụng"></label>
      <label>Giá nhập / giá vốn (VNĐ)<input name="costPrice" data-money-input type="number" min="0" step="1000" required value="${editing ? product.costPrice : ""}" placeholder="0"></label>
      <label>Giá bán (VNĐ)<input name="salePrice" data-money-input type="number" min="0" step="1000" required value="${editing ? product.salePrice : ""}" placeholder="0"></label>
      <label>Tổng số lượng đã nhập<input name="qtyImported" type="number" min="0" step="1" required value="${editing ? product.qtyImported : "0"}"></label>
      <label>Tổng số lượng đã bán<input name="qtySold" type="number" min="0" step="1" required value="${editing ? product.qtySold : "0"}"></label>
      <label>Đã bán trong 30 ngày<input name="sold30" type="number" min="0" step="1" required value="${editing ? sales[30] : "0"}"></label>
      <label>Đã bán trong 60 ngày<input name="sold60" type="number" min="0" step="1" required value="${editing ? sales[60] : "0"}"></label>
      <label>Đã bán trong 90 ngày<input name="sold90" type="number" min="0" step="1" required value="${editing ? sales[90] : "0"}"></label>
      <label>Ngày nhập gần nhất<input name="lastRestockedAt" type="date" required value="${editing ? esc(product.lastRestockedAt) : inventoryDateDaysAgo(0)}"></label>
      <label>Ngưỡng tồn kho thấp<input name="lowStockThreshold" type="number" min="0" step="1" value="${editing ? product.lowStockThreshold : "8"}"></label>
      <label>Mã hàng (SKU)<input name="sku" maxlength="30" value="${editing ? esc(product.sku) : ""}" placeholder="Tự đặt mã hàng"></label>
      <label class="full-field">Mô tả ngắn<input name="note" maxlength="120" value="${editing ? esc(product.note) : ""}" placeholder="Thông tin ngắn về sản phẩm"></label>
      <div class="inventory-stock-preview full-field">Số lượng còn lại dự kiến: <strong id="inventoryStockPreview">${editing ? Math.max(0, product.qtyImported - product.qtySold) : 0} sản phẩm</strong></div>
      <div class="form-actions"><button class="button button-primary" type="submit">${editing ? "Lưu thay đổi" : "Thêm vào danh mục"}</button><button class="button button-quiet" type="button" data-cancel-edit>Hủy</button></div>
    </form>
  </section>`;
}

function productRow(product, periodDays = state.seller.inventoryPeriod || 30) {
  const p = normalizeInventoryProduct(product);
  const profit = productProfit(p);
  const assessment = inventoryAssessment(p, periodDays);
  const coverageText = Number.isFinite(assessment.coverageDays)
    ? `${Math.ceil(assessment.coverageDays)} ngày tồn dự kiến`
    : "Chưa có dữ liệu bán";
  const levelClass = assessment.level === "healthy" ? "normal" : assessment.level === "watch" ? "warning" : "low-stock";
  const ageText = assessment.stockAgeDays === 0 ? "Nhập hôm nay" : `Nhập gần nhất ${assessment.stockAgeDays} ngày trước`;
  return `<tr data-product-row="${p.id}">
      <td><div class="product-cell"><span class="product-small-icon">▦</span><div><b>${esc(p.name)}</b><small>${esc(p.category)} · ${esc(p.sku)}</small><small class="inventory-price-detail">Vốn ${money(p.costPrice)} · Bán ${money(p.salePrice)} · Lãi ${signedMoney(profit)}</small></div></div></td>
      <td><strong>${p.qtyImported.toLocaleString("vi-VN")}</strong></td>
      <td>${p.qtySold.toLocaleString("vi-VN")}</td>
      <td><strong class="inventory-remaining">${p.stock.toLocaleString("vi-VN")}</strong></td>
      <td><strong>${assessment.soldInPeriod.toLocaleString("vi-VN")}</strong><small class="table-sub">${periodDays} ngày · ${assessment.averageDailySales.toFixed(2).replace(".", ",")}/ngày</small></td>
      <td><span class="inventory-age">${ageText}</span><small class="table-sub">${coverageText}</small></td>
      <td><span class="status-chip ${levelClass}">${assessment.status}</span><small class="table-sub inventory-recommendation">${esc(assessment.recommendation)}</small></td>
      <td><div class="row-actions inventory-actions"><button type="button" class="mini-action" data-edit-product="${p.id}">Sửa</button><button type="button" class="mini-action restock" data-restock-product="${p.id}">＋ Nhập thêm</button><button type="button" class="mini-action delete" data-delete-product="${p.id}">Xóa</button></div></td>
    </tr>
    ${state.editingProductId === p.id ? `<tr class="edit-row"><td colspan="8">${productFormMarkup(p)}</td></tr>` : ""}`;
}

function offersPage() {
  const cards = marketplaceOfferSources.map(source => {
    const voucher = demoMarketplaceVouchers.find(item => item.platform === source.id);
    const saved = (state.savedVouchers || []).includes(voucher.id);
    return `<article class="marketplace-offer-card platform-${source.theme}">
      <div class="marketplace-offer-top"><span class="marketplace-logo"><img src="${source.logo}" alt="${esc(source.name)}"></span><span class="official-source">${tr("VOUCHER MÔ PHỎNG", "SIMULATED VOUCHER")}</span></div>
      <div class="marketplace-offer-copy"><small>${esc(source.name)} · DEMO</small><h2>${tr("Voucher", "Voucher")} ${esc(source.name)}</h2><p>${esc(voucher.label)} ${tr("cho đơn từ", "on orders from")} ${money(voucher.minSpend)}, ${tr("mức giảm tối đa", "up to")} ${money(voucher.maxDiscount)}.</p></div>
      <div class="demo-voucher-strip"><b>${esc(voucher.code)}</b><span>HSD ${esc(voucher.expiry)}</span></div>
      <div class="marketplace-offer-bottom"><span>${tr("Chỉ áp dụng cho sản phẩm", "Only valid for")} ${esc(source.name)}</span><button type="button" data-claim-voucher="${esc(voucher.id)}" ${saved ? "disabled" : ""}>${saved ? tr("Đã lưu vào kho ✓", "Saved ✓") : tr("Lưu mã vào kho +", "Save coupon +")}</button></div>
    </article>`;
  }).join("");
  const savedCount = (state.savedVouchers || []).length;
  return `${heading(tr("ƯU ĐÃI TỪ CÁC SÀN", "MARKETPLACE OFFERS"), tr("Ưu đãi & mã giảm giá", "Offers & coupons"), tr("Lưu voucher mô phỏng vào kho, sau đó chọn mã tại giỏ hàng để giảm tổng tiền.", "Save simulated vouchers, then apply one in your cart to reduce the total."))}
    <section class="offers-hero"><span class="offers-hero-icon">％</span><div><span>${tr("VOUCHER MÔ PHỎNG · DÙNG TRONG APP", "SIMULATED VOUCHERS · IN APP ONLY")}</span><h2>${tr("Kho ưu đãi của bạn", "Your offer wallet")}</h2><p>${tr("Chọn mã đã lưu ở giỏ hàng để áp dụng cho sản phẩm cùng sàn.", "Apply a saved coupon to matching marketplace products in your cart.")}</p></div><span class="offers-hero-sparkle" aria-hidden="true">✦</span></section>
    <div class="offers-section-heading"><div><h2>${tr("Voucher theo sàn", "Marketplace vouchers")}</h2><p>${savedCount ? tr(`Bạn đã lưu ${savedCount} mã. Có thể áp dụng tại giỏ hàng.`, `You saved ${savedCount} coupons. Apply one in your cart.`) : tr("Lưu mã bạn muốn dùng; voucher demo không kết nối chương trình thật của sàn.", "Save a coupon to try it; demo vouchers are not connected to marketplace programs.")}</p></div><span>${marketplaceOfferSources.length} ${tr("sàn", "marketplaces")}</span></div>
    <section class="marketplace-offer-grid">${cards}</section>
    <div class="offers-demo-note"><span aria-hidden="true">ⓘ</span><p>${tr("Đây là mã giảm giá mô phỏng để thử giao diện và cách tính tiền. Mã không có giá trị sử dụng trên Shopee, Tiki, Lazada hoặc TikTok Shop.", "These demo coupons only illustrate the interface and price calculation. They cannot be used on Shopee, Tiki, Lazada or TikTok Shop.")}</p><button class="button button-quiet" type="button" data-go="orders">${tr("Mở giỏ hàng →", "Open cart →")}</button></div>`;
}

function sellerOrders() {
  const orders = state.seller.orders;
  const pending = orders.filter(order => order.status === "Ch\u1edd x\u1eed l\u00fd").length;
  const shipping = orders.filter(order => order.status === "\u0110ang giao").length;
  const completed = orders.filter(order => order.status === "Ho\u00e0n t\u1ea5t").length;
  return `<section class="orders-hero"><div class="orders-hero-copy"><span class="orders-hero-kicker">\u25a3 &nbsp; QU\u1ea2N L\u00dd \u0110\u01a0N H\u00c0NG</span><h1>\u0110\u01a1n h\u00e0ng <em>c\u1ee7a c\u1eeda h\u00e0ng</em></h1><p>Theo d\u00f5i y\u00eau c\u1ea7u mua, x\u00e1c nh\u1eadn v\u00e0 c\u1eadp nh\u1eadt tr\u1ea1ng th\u00e1i x\u1eed l\u00fd.</p></div></section>
    <div class="stats-grid order-stats">${statCard("T\u1ed5ng \u0111\u01a1n trong tu\u1ea7n", String(orders.length), "So v\u1edbi tu\u1ea7n tr\u01b0\u1edbc", "receipt", "", "", [], "pink")}${statCard("\u0110\u01a1n ch\u1edd x\u1eed l\u00fd", String(pending), "C\u1ea7n x\u1eed l\u00fd ngay", "shoppingBag", "", "", [], "lilac")}${statCard("\u0110ang giao", String(shipping), "\u0110ang v\u1eadn chuy\u1ec3n", "orders", "", "", [], "green")}</div>
    <section class="panel table-panel orders-table-panel"><div class="panel-heading table-panel-heading"><div><h2>Danh s\u00e1ch \u0111\u01a1n h\u00e0ng</h2><p>Th\u1ed1ng k\u00ea \u0111\u01a1n \u0111\u1eb7t h\u00e0ng theo tr\u1ea1ng th\u00e1i x\u1eed l\u00fd</p></div><div class="orders-table-tools"><select aria-label="Kho\u1ea3ng th\u1eddi gian"><option>30 ng\u00e0y</option><option>7 ng\u00e0y</option><option>T\u1ea5t c\u1ea3</option></select><input class="table-search" placeholder="T\u00ecm ki\u1ebfm \u0111\u01a1n h\u00e0ng..."><button class="orders-filter-button" type="button">\u25bc &nbsp; B\u1ed9 l\u1ecdc</button></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>M\u00c3 \u0110\u01a0N</th><th>KH\u00c1CH H\u00c0NG</th><th>S\u1ea2N PH\u1ea8M</th><th>GI\u00c1 TR\u1eca</th><th>NG\u00c0Y \u0110\u1eb6T</th><th>TR\u1ea0NG TH\u00c1I</th><th>THANH TO\u00c1N</th><th>THAO T\u00c1C</th></tr></thead><tbody>${orders.map(order=>`<tr><td><b>${esc(order.id)}</b></td><td>${esc(order.customer)}</td><td>${esc(order.items)}</td><td><strong>${money(order.total)}</strong></td><td>${esc(order.date)}</td><td><span class="status-chip ${order.status === "Ch\u1edd x\u1eed l\u00fd" ? "pending" : "normal"}">${esc(order.status)}</span></td><td>${esc(order.paymentStatus || "\u2014")}</td><td>${order.status === "Ch\u1edd x\u1eed l\u00fd" ? `<button type="button" class="mini-action" data-accept-order="${esc(order.id)}">X\u00e1c nh\u1eadn</button>` : order.status === "\u0110ang x\u1eed l\u00fd" ? `<button type="button" class="mini-action" data-order-action="ship" data-order-id="${esc(order.id)}">B\u00e0n giao v\u1eadn chuy\u1ec3n</button>` : order.status === "Y\u00eau c\u1ea7u ho\u00e0n ti\u1ec1n" ? `<button type="button" class="mini-action" data-order-action="refund" data-order-id="${esc(order.id)}">Duy\u1ec7t ho\u00e0n ti\u1ec1n</button>` : `<span class="muted-cell">\u0110\u00e3 c\u1eadp nh\u1eadt</span>`}</td></tr>`).join("")}</tbody></table></div><div class="orders-table-footer">Hi\u1ec3n th\u1ecb 1 \u2013 ${orders.length} tr\u00ean ${orders.length} k\u1ebft qu\u1ea3 <span>\u2039 &nbsp; 1 &nbsp; \u203a</span></div></section>`;
}

function sellerFinance() {
  const s = state.seller;
  const totalCosts = sellerTotalCosts();
  const profit = sellerProfit();
  const margin = s.monthlyRevenue ? Math.round(profit / s.monthlyRevenue * 1000) / 10 : 0;
  const costShare = totalCosts ? Math.round(s.costOfGoods / totalCosts * 100) : 0;
  const operatingShare = 100 - costShare;
  return `<section class="seller-finance-hero">
      <div class="seller-finance-hero-copy"><span class="seller-finance-kicker">T\u00c0I CH\u00cdNH C\u1ee6A H\u00c0NG</span><h1>Doanh thu, chi ph\u00ed & <em>l\u1ee3i nhu\u1eadn</em></h1><p>Theo d\u00f5i bi\u1ebfn \u0111\u1ed9ng doanh thu, chi ph\u00ed v\u00e0 l\u1ee3i nhu\u1eadn theo th\u1eddi gian.</p></div>
    </section>
    <div class="stats-grid seller-finance-stats">
      ${statCard("Doanh thu b\u00e1n \u0111\u01b0\u1ee3c", money(s.monthlyRevenue), "T\u1ed5ng gi\u00e1 tr\u1ecb h\u00e0ng \u0111\u00e3 b\u00e1n", "trend", "", "", [], "pink")}
      ${statCard("T\u1ed5ng chi ph\u00ed b\u00e1n", money(totalCosts), "Gi\u00e1 v\u1ed1n + chi ph\u00ed v\u1eadn h\u00e0nh", "receipt", "", "", [], "lilac")}
      ${statCard("L\u1ee3i nhu\u1eadn t\u1ea1m t\u00ednh", money(profit), "Doanh thu tr\u1eeb t\u1ed5ng chi ph\u00ed", "wallet", profit >= 0 ? "positive-text" : "warning-text", "", [], "green")}
      ${statCard("T\u1ef7 su\u1ea5t l\u1ee3i nhu\u1eadn", `${margin}%`, "L\u1ee3i nhu\u1eadn / doanh thu", "percent", "", "", [], "orange")}
    </div>
    <div class="seller-finance-grid">
      <section class="panel finance-costs-panel"><div class="panel-heading"><div><h2>C\u00e1c kho\u1ea3n chi ph\u00ed</h2><p>Ph\u00e2n b\u1ed5 chi ph\u00ed theo danh m\u1ee5c trong th\u00e1ng n\u00e0y</p></div><select aria-label="Kho\u1ea3ng th\u1eddi gian"><option>Th\u00e1ng n\u00e0y</option><option>7 ng\u00e0y</option><option>T\u1ea5t c\u1ea3</option></select></div>
        <div class="finance-cost-content"><div class="finance-donut-wrap"><div class="finance-donut" style="--goods-share:${costShare}%"><div><strong>${money(totalCosts)}</strong><span>T\u1ed5ng chi ph\u00ed</span></div></div></div><div class="finance-cost-legend">
          <div class="finance-line"><span><i class="finance-dot pink"></i>Chi ph\u00ed nh\u1eadp h\u00e0ng</span><strong>${money(s.costOfGoods)} <small>${costShare}%</small></strong></div>
          <div class="finance-line"><span><i class="finance-dot lilac"></i>Chi ph\u00ed v\u1eadn h\u00e0nh</span><strong>${money(s.operatingCosts)} <small>${operatingShare}%</small></strong></div>
          <div class="finance-total-line"><span>T\u1ed5ng chi ph\u00ed</span><strong>${money(totalCosts)}</strong></div>
        </div></div>
      </section>
      <section class="panel finance-results-panel"><div class="panel-heading"><div><h2>K\u1ebft qu\u1ea3 kinh doanh</h2><p>Bi\u1ebfn \u0111\u1ed9ng doanh thu v\u00e0 l\u1ee3i nhu\u1eadn g\u1ea7n \u0111\u00e2y</p></div><div class="finance-chart-legend"><span><i class="finance-dot pink"></i>Doanh thu</span><span><i class="finance-dot lilac"></i>L\u1ee3i nhu\u1eadn</span></div></div>
        <div class="finance-chart"><div class="finance-chart-y"><span>${money(s.monthlyRevenue)}</span><span>${money(Math.round(s.monthlyRevenue * .66))}</span><span>${money(Math.round(s.monthlyRevenue * .33))}</span><span>0\u0111</span></div><svg viewBox="0 0 600 190" preserveAspectRatio="none" role="img" aria-label="Bi\u1ec3u \u0111\u1ed3 doanh thu v\u00e0 l\u1ee3i nhu\u1eadn"><defs><linearGradient id="financeRevenueFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f02b9b" stop-opacity=".2"/><stop offset="1" stop-color="#f02b9b" stop-opacity="0"/></linearGradient></defs><path class="finance-chart-area" d="M0 125 C55 104 67 83 120 88 S190 117 240 100 S300 66 360 75 S435 92 480 61 S552 48 600 32 L600 190 L0 190Z"/><path class="finance-chart-revenue" d="M0 125 C55 104 67 83 120 88 S190 117 240 100 S300 66 360 75 S435 92 480 61 S552 48 600 32"/><path class="finance-chart-profit" d="M0 158 C55 144 67 126 120 130 S190 151 240 137 S300 112 360 119 S435 130 480 109 S552 98 600 82"/><g class="finance-chart-points"><circle cx="0" cy="125" r="4"/><circle cx="120" cy="88" r="4"/><circle cx="240" cy="100" r="4"/><circle cx="360" cy="75" r="4"/><circle cx="480" cy="61" r="4"/><circle cx="600" cy="32" r="4"/></g></svg></div><div class="finance-chart-x"><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span></div>
      </section>
    </div>
    <section class="panel expense-adjust-panel"><div class="panel-heading"><div><h2>C\u1eadp nh\u1eadt chi ph\u00ed c\u1eeda h\u00e0ng</h2><p>\u0110i\u1ec1u ch\u1ec9nh s\u1ed1 li\u1ec7u \u0111\u1ec3 theo d\u00f5i k\u1ebft qu\u1ea3 kinh doanh</p></div><span class="status-pill">D\u1eef li\u1ec7u demo</span></div>
      <form id="sellerFinanceForm" class="finance-edit-form"><label>Doanh thu b\u00e1n \u0111\u01b0\u1ee3c (VN\u0110)<input name="revenue" data-money-input type="number" min="0" step="1000" value="${s.monthlyRevenue}" required></label><label>Chi ph\u00ed nh\u1eadp h\u00e0ng / gi\u00e1 v\u1ed1n (VN\u0110)<input name="goodsCost" data-money-input type="number" min="0" step="1000" value="${s.costOfGoods}" required></label><label>Chi ph\u00ed v\u1eadn h\u00e0nh (VN\u0110)<input name="operating" data-money-input type="number" min="0" step="1000" value="${s.operatingCosts}" required></label><button class="button button-primary" type="submit">C\u1eadp nh\u1eadt b\u00e1o c\u00e1o</button></form>
    </section>`;
}

function profilePage() {
  const en = state.preferences?.language === "en";
  const t = (vi, english) => en ? english : vi;
  const account = authSession.account || {};
  const profile = profileUiState.profile || {};
  const seller = state.role === "seller";
  const name = seller ? "Cửa hàng Demo" : "Nguyễn Văn A";
  const email = account.email || "";
  const phone = profile.phone || "";
  const role = seller ? t("Người bán", "Seller") : t("Người mua", "Buyer");
  const avatar = profile.avatarData
    ? `<img src="${esc(profile.avatarData)}" alt="${t("Ảnh đại diện", "Profile photo")}">`
    : (seller ? "CD" : "NA");
  const emailParts = email.split("@");
  const maskedEmail = emailParts.length === 2 ? `${emailParts[0].slice(0, 1)}***@${emailParts[1]}` : (email || "—");
  const digits = phone.replace(/\D/g, "");
  const maskedPhone = digits.length > 4 ? `${digits.slice(0, 2)}${"*".repeat(Math.max(4, digits.length - 4))}${digits.slice(-2)}` : (phone || "—");
  const shownEmail = profileUiState.privacyVisible ? email : maskedEmail;
  const shownPhone = profileUiState.privacyVisible ? (phone || "—") : maskedPhone;
  const formatDate = value => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? esc(value) : date.toLocaleDateString(en ? "en-US" : "vi-VN");
  };
  const rows = fields => fields.map(([label, value]) => `<div class="profile-info-field"><span>${label}</span><strong>${value || "—"}</strong></div>`).join("");
  const renderStats = (label, value, note = "") => `<article class="profile-stat-card"><span>${label}</span><strong>${value}</strong>${note ? `<small>${note}</small>` : ""}</article>`;
  const buyer = state.buyer || {};
  const sellerState = state.seller || {};
  const transactions = Array.isArray(buyer.transactions) ? buyer.transactions : [];
  const scans = Array.isArray(state.aiScanHistory) && state.aiScanHistory.length ? state.aiScanHistory : (Array.isArray(state.linkHistory) ? state.linkHistory : []);
  const levels = scans.reduce((counts, item) => {
    const score = Number(item.risk_score ?? item.score ?? item.riskScore);
    const level = item.level || item.result?.level || (Number.isFinite(score) ? (score >= 60 ? "danger" : score >= 25 ? "warning" : "safe") : "safe");
    if (level === "high" || level === "danger" || level === "dangerous") counts.danger += 1;
    else if (level === "warning" || level === "suspicious" || level === "suspect") counts.warning += 1;
    else counts.safe += 1;
    return counts;
  }, { safe: 0, warning: 0, danger: 0 });
  const products = Array.isArray(sellerState.products) ? sellerState.products : [];
  const pendingCount = Array.isArray(sellerState.orders)
    ? sellerState.orders.filter(order => /chờ|pending/i.test(String(order.status || ""))).length
    : Number(sellerState.ordersPending) || 0;
  const lowStockCount = products.filter(product => Number(product.stock) <= Number(product.lowStockThreshold ?? 5)).length;
  const ratings = products.map(product => Number(product.rating ?? product.averageRating)).filter(value => Number.isFinite(value) && value > 0);
  const averageRating = ratings.length ? (ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(1) : "—";
  const budget = Number(buyer.monthlyBudget) || 0;
  const spend = Number(buyer.monthlySpend) || 0;
  const budgetRatio = budget ? Math.min(100, Math.round(spend / budget * 100)) : 0;
  const stats = seller ? [
    renderStats(t("Sản phẩm đang bán", "Active products"), products.length),
    renderStats(t("Đơn chờ xử lý", "Orders awaiting processing"), pendingCount),
    renderStats(t("Doanh thu tháng này", "Revenue this month"), money(sellerState.monthlyRevenue)),
    renderStats(t("Sản phẩm sắp hết", "Low-stock products"), lowStockCount),
    renderStats(t("Điểm đánh giá trung bình", "Average rating"), averageRating)
  ].join("") : [
    renderStats(t("Đơn đã mua", "Purchases"), transactions.filter(item => Number(item.amount) > 0).length),
    renderStats(t("Chi tiêu tháng này", "Spent this month"), money(spend)),
    renderStats(t("Ngân sách tháng", "Monthly budget"), `${money(budget)}`, `${budgetRatio}% ${t("đã sử dụng", "used")}`),
    renderStats(t("Sản phẩm đã lưu", "Saved products"), Array.isArray(state.shopSavedIds) ? state.shopSavedIds.length : 0),
    renderStats(t("Link an toàn", "Safe links"), levels.safe),
    renderStats(t("Link nghi ngờ", "Suspicious links"), levels.warning),
    renderStats(t("Link nguy hiểm", "Dangerous links"), levels.danger)
  ].join("");

  const contact = "";
  const information = seller ? [
    [t("Tên cửa hàng", "Store name"), esc(profile.storeName || "")],
    [t("Mô tả", "Description"), esc(profile.storeDescription || "")],
    [t("Người phụ trách", "Contact person"), esc(contact)],
    [t("Email liên hệ", "Contact email"), esc(shownEmail)],
    [t("Số điện thoại", "Phone number"), esc(shownPhone)],
    [t("Địa chỉ kho", "Warehouse address"), esc(profile.warehouseAddress || "")],
    [t("Ngành hàng chính", "Main category"), esc(profile.mainCategory || "")],
    [t("Ngày mở cửa hàng", "Store opening date"), formatDate(profile.openedAt)],
    [t("Vai trò", "Role"), role]
  ] : [
    [t("Họ và tên", "Full name"), esc(name)],
    [t("Email", "Email"), esc(shownEmail)],
    [t("Số điện thoại", "Phone number"), esc(shownPhone)],
    [t("Địa chỉ giao hàng mặc định", "Default shipping address"), esc(profile.shippingAddress || "")],
    [t("Ngày tham gia", "Joined"), formatDate(account.createdAt)],
    [t("Vai trò", "Role"), role]
  ];
  const status = profileUiState.loading
    ? `<div class="profile-load-status" role="status">${t("Đang tải hồ sơ…", "Loading profile…")}</div>`
    : profileUiState.error
    ? `<div class="profile-load-status warning" role="status">${t("Không kết nối được hồ sơ máy chủ; đang hiển thị dữ liệu tạm từ phiên hiện tại.", "Could not reach the profile service; showing temporary data from this session.")} ${esc(profileUiState.error)} <button class="text-button" id="profileRetryButton" type="button">${t("Thử lại", "Retry")}</button></div>`
      : "";
  const editForm = profileUiState.editing ? `
    <form id="profileEditForm" class="profile-edit-form">
      <div class="profile-form-grid">
        <label>${t("Họ và tên", "Full name")}<input name="fullName" value="" minlength="2" maxlength="80" required autocomplete="off"></label>
        <label>${t("Số điện thoại", "Phone number")}<input name="phone" type="tel" value="${esc(phone)}" maxlength="24" autocomplete="tel" pattern="[+0-9()\\s-]{7,24}"></label>
        <label class="profile-image-field">${seller ? t("Logo cửa hàng", "Store logo") : t("Ảnh đại diện", "Profile photo")}<input id="profileAvatarInput" type="file" accept="image/png,image/jpeg,image/webp"><small>${t("PNG, JPEG hoặc WebP, tối đa 1 MB", "PNG, JPEG or WebP, up to 1 MB")}</small></label>
        <input type="hidden" name="avatarData" value="${esc(profile.avatarData || "")}">
        ${seller ? `
          <label>${t("Tên cửa hàng", "Store name")}<input name="storeName" value="${esc(profile.storeName || "")}" maxlength="120"></label>
          <label>${t("Người phụ trách", "Contact person")}<input name="contactName" value="" maxlength="80" autocomplete="off"></label>
          <label>${t("Ngành hàng chính", "Main category")}<input name="mainCategory" value="${esc(profile.mainCategory || "")}" maxlength="100"></label>
          <label>${t("Ngày mở cửa hàng", "Store opening date")}<input name="openedAt" type="date" value="${esc(profile.openedAt || "")}"></label>
          <label class="profile-form-wide">${t("Mô tả cửa hàng", "Store description")}<textarea name="storeDescription" maxlength="500" rows="3">${esc(profile.storeDescription || "")}</textarea></label>
          <label class="profile-form-wide">${t("Địa chỉ kho", "Warehouse address")}<textarea name="warehouseAddress" maxlength="300" rows="2">${esc(profile.warehouseAddress || "")}</textarea></label>
        ` : `<label class="profile-form-wide">${t("Địa chỉ giao hàng mặc định", "Default shipping address")}<textarea name="shippingAddress" maxlength="300" rows="2">${esc(profile.shippingAddress || "")}</textarea></label>`}
      </div>
      <div class="profile-form-message" id="profileFormMessage" role="status" hidden></div>
      <div class="profile-form-actions"><button class="button button-primary" type="submit">${t("Lưu thay đổi", "Save changes")}</button><button class="button button-quiet" id="profileCancelButton" type="button">${t("Hủy", "Cancel")}</button></div>
    </form>` : "";
  const title = seller ? t("Trang cá nhân người bán", "Seller profile") : t("Trang cá nhân người mua", "Buyer profile");
  const editLabel = seller ? t("Chỉnh sửa thông tin cửa hàng", "Edit store information") : t("Chỉnh sửa thông tin", "Edit profile");

  return `${heading(t("HỒ SƠ TÀI KHOẢN", "ACCOUNT PROFILE"), title, t("Thông tin, quyền riêng tư và hoạt động được tổng hợp từ dữ liệu tài khoản hiện có.", "Profile, privacy and activity are based on data already in this account."), `<button class="button button-primary profile-edit-button" id="profileEditButton" type="button">${editLabel}</button>`)}
    ${status}
    <section class="profile-showcase">
      <div class="profile-showcase-art" aria-hidden="true"><img src="assets/assistant-shopping-robot.png" alt=""><span class="profile-heart">♥</span></div>
      <div class="profile-member-card">
        <div class="profile-member-identity"><div class="profile-member-avatar">${avatar}</div><div class="profile-member-copy"><h2>${esc(name)}<span>✓</span></h2><p>✉ &nbsp;${esc(shownEmail)}</p><span class="account-role-chip">${role}</span></div><button class="profile-pencil" type="button" id="profileEditButtonInline" aria-label="${editLabel}">✎</button></div>
        <div class="profile-member-metrics"><div><b>♟</b><strong>${seller ? products.length : transactions.filter(item => Number(item.amount) > 0).length}</strong><small>${t("Đơn hàng", "Orders")}</small></div><div><b>★</b><strong>${averageRating}</strong><small>${t("Đánh giá", "Reviews")}</small></div><div><b>♛</b><strong>${t("Thành viên", "Member")}</strong><small>${t("Ưu đãi đặc biệt", "Special offers")}</small></div></div>
      </div>
      <button class="profile-security-banner" data-go="settings" type="button"><span>✓</span><div><b>${t("Bảo mật tài khoản", "Account security")}</b><small>${t("Bạn được bảo vệ khi sử dụng workspace", "You are protected while using your workspace")}</small></div><strong>${t("An toàn", "Secure")} &nbsp;›</strong></button>
      <section class="profile-quick-panel"><h2>⚡ ${t("Các tiện ích nhanh", "Quick tools")}</h2><div class="profile-quick-grid">
        <button data-go="settings"><i>⚙</i><span><b>${t("Cài đặt tài khoản", "Account settings")}</b><small>${t("Quản lý thông tin cá nhân của bạn", "Manage your personal information")}</small></span><strong>›</strong></button>
        <button data-go="account"><i>▤</i><span><b>${t("Thanh toán & liên kết", "Payments & links")}</b><small>${t("Quản lý phương thức thanh toán", "Manage payment methods")}</small></span><strong>›</strong></button>
        <button data-go="account"><i>⬡</i><span><b>${t("Quản lý dữ liệu cá nhân", "Manage personal data")}</b><small>${t("Xem và kiểm soát dữ liệu của bạn", "Review and control your data")}</small></span><strong>›</strong></button>
        <button data-go="settings"><i>♟</i><span><b>${t("Kiểm tra an toàn", "Safety check")}</b><small>${t("Bảo vệ tài khoản của bạn", "Protect your account")}</small></span><strong>›</strong></button>
        <button class="profile-safety-wide" data-go="shopping"><i>✓</i><span><b>${t("An toàn khi mua sắm", "Shop safely")}</b><small>${t("Kiểm tra đường link với người bán trước khi thanh toán để bảo vệ thông tin của bạn.", "Check links and sellers before checkout to protect your information.")}</small></span><strong>${t("Tìm hiểu", "Learn more")}　→</strong></button>
      </div></section>
      <section class="profile-tools-panel"><header><h2>▮ ${t("Quản lý tiện ích", "Manage tools")}</h2><span>${t("Truy cập nhanh", "Quick access")}　→</span></header><div class="profile-tools-grid">
        <button data-go="offers"><i>％</i><span><b>${t("Ưu đãi & mã giảm giá", "Offers & coupons")}</b><small>${t("Săn mã hấp dẫn, tiết kiệm hơn", "Find coupons and save more")}</small></span><em>${t("Săn mã", "Browse")} →</em></button>
        <button data-go="orders"><i>▣</i><span><b>${t("Đơn mua & giỏ hàng", "Orders & cart")}</b><small>${t("Theo dõi đơn hàng của bạn", "Track your orders")}</small></span><em>${t("Xem đơn", "Orders")} →</em></button>
        <button data-go="shop"><i>⬡</i><span><b>${t("Khám phá sản phẩm", "Explore products")}</b><small>${t("Tìm kiếm sản phẩm phù hợp", "Find products for you")}</small></span><em>${t("Khám phá", "Explore")} →</em></button>
        <button data-go="finance"><i>？</i><span><b>${t("Tài chính cá nhân", "Personal finance")}</b><small>${t("Theo dõi chi tiêu, quản lý tài chính", "Track spending and manage finances")}</small></span><em>${t("Xem ngay", "View")} →</em></button>
      </div></section>
    </section>
    <div class="profile-content-grid">
      ${seller ? "" : `<button type="button" class="profile-offers-callout" data-go="offers"><span>％</span><span><b>${t("Ưu đãi dành riêng cho bạn", "Offers picked for you")}</b><small>${t("Lưu mã mô phỏng và dùng khi mua sắm", "Save demo coupons for checkout")}</small></span><strong>${t("Xem ưu đãi", "View offers")} →</strong></button>`}
      <section class="panel profile-details-panel">
        <div class="profile-identity">
          <div class="profile-page-avatar">${avatar}</div>
          <div><h2>${esc(seller ? (profile.storeName || name) : name)}</h2><p>${esc(shownEmail)}</p><span class="account-role-chip">${role}</span></div>
        </div>
        <div class="profile-fields">${rows(information)}</div>
        <div class="profile-privacy-row"><span>${t("Email và điện thoại đang được che một phần.", "Email and phone are partially hidden.")}</span><button class="text-button" id="toggleProfilePrivacy" type="button" aria-pressed="${profileUiState.privacyVisible}">${profileUiState.privacyVisible ? t("Ẩn", "Hide") : t("Hiện", "Show")}</button></div>
      </section>
      <section class="panel profile-stats-panel">
        <div class="panel-heading"><div><h2>${t("Thống kê hoạt động", "Activity statistics")}</h2><p>${seller ? t("Tổng hợp từ sản phẩm, đơn hàng và tài chính hiện có.", "Based on existing products, orders and finance data.") : t("Tổng hợp từ giao dịch, ngân sách, sản phẩm đã lưu và lịch sử kiểm tra.", "Based on transactions, budget, saved items and scan history.")}</p></div></div>
        <div class="profile-stat-grid">${stats}</div>
      </section>
    </div>
    ${editForm}`;
}

function settingsPage() {
  const prefs = state.preferences || { language: "vi", interfaceScale: 100, theme: "light" };
  const scale = Number(prefs.interfaceScale || 100);
  const paymentProviders = {
    momo: "Ví MoMo (mô phỏng)",
    zalopay: "Ví ZaloPay (mô phỏng)",
    bank: "Ngân hàng demo"
  };
  const paymentMethods = (Array.isArray(state.paymentMethods) ? state.paymentMethods : []).map(method => `
    <article class="payment-method-item">
      <span class="payment-method-icon">${method.provider === "bank" ? "▤" : "◉"}</span>
      <span class="payment-method-details"><b>${esc(method.label || paymentProviders[method.provider] || "Phương thức demo")}</b><small>${esc(paymentProviders[method.provider] || "Liên kết mô phỏng")} · •••• ${esc(String(method.lastFour || "").replace(/\D/g, "").slice(-4))}</small></span>
      <button class="text-button payment-method-remove" type="button" data-remove-payment-method="${esc(method.id)}">Xóa</button>
    </article>
  `).join("") || `<p class="payment-method-empty">Chưa có liên kết demo. Thêm một phương thức để thử giao diện.</p>`;
  return `${heading("TÙY CHỈNH / PREFERENCES", "Cài đặt ứng dụng", "Tùy chỉnh ngôn ngữ, kích cỡ giao diện và cách hiển thị theo nhu cầu.")}
    <section class="settings-hero"><div class="settings-hero-copy"><span class="settings-hero-kicker">TÙY CHỈNH / PREFERENCES</span><h1>Cài đặt ứng dụng</h1><p>Tùy chỉnh ngôn ngữ, kích cỡ giao diện và cách hiển thị theo nhu cầu.</p></div><div class="settings-hero-art" aria-hidden="true"><span class="settings-hero-spark spark-one">✦</span><span class="settings-hero-spark spark-two">✧</span><svg viewBox="0 0 380 180"><g class="settings-gear"><path d="M130 28h18l5 15 11 5 13-7 13 13-7 13 5 11 15 5v18l-15 5-5 11 7 13-13 13-13-7-11 5-5 15h-18l-5-15-11-5-13 7-13-13 7-13-5-11-15-5V82l15-5 5-11-7-13 13-13 13 7 11-5 5-14Z" fill="url(#settingsPink)"/><circle cx="139" cy="91" r="25" fill="#ffe8f5"/><circle cx="139" cy="91" r="14" fill="#ee58a8"/></g><g class="settings-slider-card"><rect x="200" y="40" width="122" height="96" rx="14" fill="#fff"/><path d="M220 67h82M220 91h82M220 115h82" stroke="#e6d8f2" stroke-width="8" stroke-linecap="round"/><path d="M246 67h56M220 91h46M267 115h35" stroke="#b98ae9" stroke-width="8" stroke-linecap="round"/><circle cx="248" cy="67" r="8" fill="#c14aab"/><circle cx="267" cy="91" r="8" fill="#ed4d9c"/><circle cx="267" cy="115" r="8" fill="#8d62cb"/></g><g class="settings-wrench"><path d="M346 43a24 24 0 0 0-28 30l-34 35a11 11 0 0 0 16 16l34-35a24 24 0 0 0 30-28l-14 14-15-3-4-15 15-14Z" fill="#d875c3"/><circle cx="294" cy="116" r="5" fill="#fbe9f5"/></g><defs><linearGradient id="settingsPink" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fb69b4"/><stop offset="1" stop-color="#d83691"/></linearGradient></defs></svg></div><div class="settings-map-art" aria-hidden="true"><svg viewBox="0 0 350 125"><path d="m33 39 16-13 20 4 8 13-10 7-5 15-13 1-4 15-14-6-4-17-13-6 4-10Zm53-10 19-7 15 4 8 11-10 6 1 15-12 7-6 16-11-4-2-14-13-8 4-14Zm40 7 19-12 24 5 4 10 16 3 8 14-12 6-4 17-15 2-8-9-14 1-9-12-14-6 7-11Zm87-4 18-5 18 8-2 11 15 4-5 12-18 3-8 12-13-3-11-15-14-3-2-12 14-2Z" fill="currentColor" opacity=".22"/><circle cx="73" cy="50" r="4"/><circle cx="159" cy="35" r="4"/><circle cx="214" cy="73" r="4"/><circle cx="287" cy="48" r="4"/></svg></div></section>
    <div class="app-settings-grid settings-refresh-grid">
      <section class="panel app-setting-card language-setting-card">
        <div class="app-setting-heading"><div class="settings-title-wrap"><span class="app-setting-icon">${statIconMarkup("globe")}</span><div><h2>Ngôn ngữ & khu vực</h2><p>Chọn ngôn ngữ hiển thị cho toàn bộ ứng dụng</p></div></div><span class="settings-close-mark" aria-hidden="true">×</span></div>
        <label class="setting-field-label" for="appLanguageSelect">NGÔN NGỮ HIỂN THỊ</label>
        <div class="language-select-wrap"><span class="language-code">${prefs.language === "en" ? "EN" : "VN"}</span><select id="appLanguageSelect"><option value="vi" ${prefs.language === "vi" ? "selected" : ""}>Tiếng Việt</option><option value="en" ${prefs.language === "en" ? "selected" : ""}>English</option></select><span class="select-chevron" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg></span></div>
        <small class="setting-help">Ngôn ngữ sẽ áp dụng cho menu, thông báo, trang tài khoản và các màn hình ứng dụng.</small>
      </section>

      <section class="panel app-setting-card scale-setting-card">
        <div class="app-setting-heading"><div class="settings-title-wrap"><span class="app-setting-icon">${statIconMarkup("type")}</span><div><h2>Kích cỡ giao diện</h2><p>Điều chỉnh kích thước chữ để có trải nghiệm phù hợp nhất</p></div></div></div>
        <div class="scale-presets">
          <button type="button" class="scale-preset ${scale === 90 ? "selected" : ""}" data-scale-preset="90"><span class="scale-radio"></span><span class="scale-choice-copy"><b><span class="scale-aa small">Aa</span> Nhỏ</b><small>Gọn gàng, tiết kiệm không gian</small></span></button>
          <button type="button" class="scale-preset ${scale === 100 ? "selected" : ""}" data-scale-preset="100"><span class="scale-radio"></span><span class="scale-choice-copy"><b><span class="scale-aa">Aa</span> Tiêu chuẩn</b><small>Cân bằng, dễ sử dụng</small></span><span class="theme-selected">Được chọn</span></button>
          <button type="button" class="scale-preset ${scale === 110 ? "selected" : ""}" data-scale-preset="110"><span class="scale-radio"></span><span class="scale-choice-copy"><b><span class="scale-aa large">Aa</span> Lớn</b><small>Rõ ràng, thoải mái hơn</small></span></button>
        </div>
        <div class="scale-range-row"><label for="uiScaleRange">TỶ LỆ HIỂN THỊ</label><input id="uiScaleRange" type="range" min="90" max="110" step="5" value="${scale}"><strong id="uiScaleValue">${scale}%</strong></div>
      </section>

      <section class="panel app-setting-card theme-setting-card">
        <div class="app-setting-heading"><div class="settings-title-wrap"><span class="app-setting-icon">${statIconMarkup("settings")}</span><div><h2>Chế độ giao diện</h2><p>Thay đổi giao diện theo sở thích của bạn</p></div></div></div>
        <div class="theme-options">
          <button type="button" class="theme-option ${prefs.theme === "light" ? "selected" : ""}" data-theme-choice="light"><span class="theme-mode-icon light-mode">${statIconMarkup("sun")}</span><span class="theme-option-text"><strong>Sáng</strong><small>Giao diện sáng, tươi mới</small></span><span class="theme-selected">Đang chọn</span></button>
          <button type="button" class="theme-option ${prefs.theme === "dark" ? "selected" : ""}" data-theme-choice="dark"><span class="theme-mode-icon dark-mode">${statIconMarkup("moon")}</span><span class="theme-option-text"><strong>Tối</strong><small>Giao diện tối, dịu mắt</small></span><span class="theme-selected">Đang chọn</span></button>
          <button type="button" class="theme-option ${prefs.theme === "auto" ? "selected" : ""}" data-theme-choice="auto"><span class="theme-mode-icon auto-mode">${statIconMarkup("wifi")}</span><span class="theme-option-text"><strong>Tự động</strong><small>Theo hệ thống</small></span><span class="theme-selected">Đang chọn</span></button>
        </div>
      </section>

      <section class="panel app-setting-card profile-setting-card">
        <div class="app-setting-heading"><div class="settings-title-wrap"><span class="app-setting-icon">${statIconMarkup("user")}</span><div><h2>Hồ sơ cá nhân & thông tin cửa hàng</h2><p>Cập nhật tên, ảnh đại diện, liên hệ, địa chỉ giao hàng hoặc hồ sơ cửa hàng.</p></div></div></div>
        <div class="setting-security-row"><div><strong>Quản lý thông tin của bạn</strong><small>Thông tin được lưu theo tài khoản đang đăng nhập.</small></div><button type="button" class="button button-secondary" data-go="profile">Mở hồ sơ cá nhân →</button></div>
      </section>

      <section class="panel app-setting-card payment-setting-card">
        <div class="app-setting-heading"><div class="settings-title-wrap"><span class="app-setting-icon">${statIconMarkup("card")}</span><div><h2>Ví & ngân hàng liên kết</h2><p>Thêm phương thức mô phỏng để kiểm thử giao diện thanh toán.</p></div></div></div>
        <div class="payment-method-list">${paymentMethods}</div>
        <form id="paymentMethodForm" class="payment-method-form">
          <label>Loại phương thức
            <select name="provider" required>
              <option value="momo">Ví MoMo (mô phỏng)</option>
              <option value="zalopay">Ví ZaloPay (mô phỏng)</option>
              <option value="bank">Ngân hàng demo</option>
            </select>
          </label>
          <label>Tên gợi nhớ<input name="label" maxlength="40" placeholder="Ví dụ: Ví cá nhân" required></label>
          <label>4 số cuối (chỉ dùng dữ liệu demo)<input name="lastFour" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="1234" autocomplete="off" required></label>
          <button class="button button-primary" type="submit">Thêm liên kết demo</button>
        </form>
        <p class="payment-demo-notice">Đây chỉ là mô phỏng lưu tên gợi nhớ và 4 số cuối trong workspace; chưa kết nối ngân hàng, không xử lý giao dịch. Không nhập số tài khoản đầy đủ, mật khẩu hoặc OTP.</p>
      </section>

      <section class="panel app-setting-card account-security-shortcut">
        <div class="app-setting-heading"><div class="settings-title-wrap"><span class="app-setting-icon">${statIconMarkup("shield")}</span><div><h2>Bảo mật tài khoản</h2><p>Quản lý mật khẩu và thông tin đăng nhập của bạn</p></div></div></div>
        <div class="setting-security-row"><div><strong>Đổi mật khẩu</strong><small>Thay đổi mật khẩu tài khoản hiện tại</small></div><button type="button" class="button button-secondary" data-go="account">Mở tài khoản & bảo mật →</button></div>
      </section>
    </div>`;
}

function accountPage() {
  const account = authSession.account || {};
  const roleLabel = account.role === "seller" ? "Người bán" : "Người mua";
  return `${heading("TÀI KHOẢN / ACCOUNT SECURITY", "Tài khoản & bảo mật", "Quản lý thông tin tài khoản và thay đổi mật khẩu đăng nhập.")}
    <div class="account-settings-layout">
      <section class="panel account-profile-panel">
        <div class="account-profile-top"><span class="account-profile-avatar">TK</span><div><h2>Tài khoản</h2><p>${esc(account.email || "")}</p><span class="account-role-chip">${roleLabel}</span></div></div>
        <div class="account-info-line"><span>Họ và tên</span><strong>Đã ẩn</strong></div>
        <div class="account-info-line"><span>Email đăng nhập</span><strong>${esc(account.email || "—")}</strong></div>
        <div class="account-info-line"><span>Loại tài khoản</span><strong>${roleLabel}</strong></div>
        <div class="account-info-line"><span>Trạng thái phiên</span><strong class="account-session-status">Đang đăng nhập</strong></div>
      </section>
      <section class="panel password-change-panel">
        <div class="panel-heading"><div><h2>Đổi mật khẩu</h2><p>Nhập mật khẩu hiện tại, sau đó thiết lập mật khẩu mới.</p></div><span class="app-setting-icon">▣</span></div>
        <form id="changePasswordForm" class="password-change-form">
          <label>Mật khẩu hiện tại<input type="password" name="currentPassword" autocomplete="current-password" minlength="8" required placeholder="Nhập mật khẩu hiện tại"></label>
          <label>Mật khẩu mới<input type="password" name="newPassword" autocomplete="new-password" minlength="8" required placeholder="Tối thiểu 8 ký tự"></label>
          <label>Xác nhận mật khẩu mới<input type="password" name="confirmNewPassword" autocomplete="new-password" minlength="8" required placeholder="Nhập lại mật khẩu mới"></label>
          <div id="changePasswordMessage" class="auth-form-message" hidden></div>
          <button class="button button-primary" type="submit">Cập nhật mật khẩu</button>
        </form>
        <div class="password-security-note"><strong>▣ Bảo vệ tài khoản</strong><p>Mật khẩu mới sẽ được băm bằng PBKDF2 trên trình duyệt trong bản demo. Khi triển khai thật, cần chuyển xác thực về máy chủ và quản lý phiên bằng cookie bảo mật.</p></div>
      </section>
    </div>`;
}

function applyAppPreferences() {
  const prefs = state.preferences || {};
  const language = prefs.language === "en" ? "en" : "vi";
  const scale = Math.min(110, Math.max(90, Number(prefs.interfaceScale) || 100));
  const theme = prefs.theme === "auto"
    ? (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : prefs.theme === "dark" ? "dark" : "light";
  document.documentElement.lang = language;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.setProperty("--interface-zoom", String(scale / 100));
}

window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (state.preferences?.theme === "auto") applyAppPreferences();
});

const APP_TRANSLATIONS = {
  "Trang cá nhân": "My profile", "Mở trang cá nhân": "Open profile", "Mở menu tài khoản": "Open account menu",
  "Họ tên cần từ 2 đến 80 ký tự.": "Full name must be 2 to 80 characters.",
  "Số điện thoại chưa đúng định dạng.": "The phone number format is invalid.",
  "Một hoặc nhiều trường vượt quá độ dài cho phép.": "One or more fields exceed the allowed length.",
  "Ảnh đại diện cần là PNG, JPEG hoặc WebP và nhỏ hơn 1 MB.": "The profile image must be PNG, JPEG or WebP and smaller than 1 MB.",
  "Ngày mở cửa hàng chưa đúng định dạng.": "The store opening date is invalid.",
  "Ảnh cần là PNG, JPEG hoặc WebP và nhỏ hơn 1 MB.": "Choose a PNG, JPEG or WebP image smaller than 1 MB.",
  "Ảnh đã sẵn sàng để lưu.": "The image is ready to save.",
  "Không thể đọc ảnh trên thiết bị này.": "The image could not be read on this device.",
  "Đang lưu hồ sơ…": "Saving profile…", "Đã lưu thông tin hồ sơ.": "Profile saved.",
  "KHÔNG GIAN CỦA BẠN": "YOUR WORKSPACE", "CỬA HÀNG": "STORE", "TÙY CHỈNH": "PREFERENCES",
  "Tổng quan": "Overview", "Tổng quan cửa hàng": "Store overview", "Shop": "Shop",
  "Trợ lý mua sắm AI": "AI Shopping Assistant", "Tài chính cá nhân": "Personal Finance",
  "Đơn mua": "My Orders", "Quản lý hàng hóa": "Product Management", "Quản lý đơn hàng": "Order Management",
  "Tài chính cửa hàng": "Store Finance", "Cài đặt": "Settings", "Tài khoản & bảo mật": "Account & security",
  "SHOP / KHÁM PHÁ SẢN PHẨM": "SHOP / DISCOVER PRODUCTS", "Lướt xem sản phẩm bạn yêu thích": "Browse products you love", "Khám phá nhiều mặt hàng từ các cửa hàng và nền tảng khác nhau trong cùng một nơi.": "Explore products from many shops and marketplaces in one place.", "Mỗi ngày một lựa chọn": "A choice for every day", "phù hợp với bạn.": "made for you.", "Tìm món đồ cần thiết, xem nhanh giá tham khảo và chọn cửa hàng để tiếp tục tìm hiểu.": "Find what you need, compare reference prices and choose a shop to learn more.", "Khám phá ngay": "Explore now", "Khám phá cửa hàng": "Explore shops", "Sản phẩm được trộn từ nhiều shop và sàn thương mại": "Products from multiple shops and marketplaces", "Nhiều cửa hàng · Nhiều nền tảng →": "Many shops · Many platforms →", "Tìm sản phẩm": "Search products",
  "Không gian cá nhân": "Personal workspace", "Không gian cửa hàng": "Store workspace",
  "Trải nghiệm mua sắm an toàn": "Safer shopping experience", "Quản lý hoạt động kinh doanh": "Manage business operations",
  "Bạn đang được bảo vệ": "You are protected", "Luôn kiểm soát quyết định mua hàng": "Stay in control of your purchases",
  "Cửa hàng đang hoạt động": "Your store is active", "Theo dõi hàng hóa và đơn bán": "Track products and sales",
  "Người mua": "Buyer", "Người bán": "Seller", "Vai trò": "Role", "Trợ giúp": "Help", "Thông báo": "Notifications",
  "Đăng nhập tài khoản khác": "Sign in to another account", "Tạo tài khoản mới": "Create a new account", "Đăng xuất": "Sign out",
  "Quyền riêng tư": "Privacy", "Giao diện bản demo": "Demo interface", "Không gian người mua": "Buyer workspace", "Không gian người bán": "Seller workspace",
  "Cài đặt ứng dụng": "Application settings", "Tùy chỉnh ngôn ngữ, kích cỡ giao diện và cách hiển thị theo nhu cầu.": "Customize the language, interface size and appearance to suit your needs.",
  "Ngôn ngữ & khu vực": "Language & region", "Chọn ngôn ngữ hiển thị cho toàn bộ ứng dụng": "Choose the display language for the entire application",
  "NGÔN NGỮ ỨNG DỤNG": "APPLICATION LANGUAGE", "Tiếng Việt": "Vietnamese", "Ngôn ngữ sẽ áp dụng cho menu, thông báo, trang tài khoản và các màn hình ứng dụng.": "The selected language applies to menus, notifications, account pages and application screens.",
  "Kích cỡ giao diện": "Interface size", "Điều chỉnh kích thước chữ và các thành phần trên màn hình": "Adjust text and interface element sizes",
  "Nhỏ": "Small", "Tiêu chuẩn": "Standard", "Lớn": "Large", "90% · Gọn, hiển thị nhiều nội dung": "90% · Compact, fits more content", "100% · Cân bằng, dễ quan sát": "100% · Balanced and comfortable", "110% · Chữ lớn, dễ đọc từ xa": "110% · Larger text, easier to read",
  "TỶ LỆ HIỂN THỊ": "DISPLAY SCALE", "Giao diện sáng / tối": "Light / dark appearance", "Chọn chế độ hiển thị phù hợp với môi trường làm việc": "Choose an appearance that suits your workspace",
  "Sáng": "Light", "Tối": "Dark", "☀ Sáng": "☀ Light", "☾ Tối": "☾ Dark", "Nền trắng, chữ rõ ràng": "White background, clear text", "Nền tối, giảm độ chói": "Dark background, reduced glare", "Đang chọn": "Selected",
  "Bảo mật tài khoản": "Account security", "Quản lý mật khẩu và thông tin đăng nhập của bạn": "Manage your password and sign-in information",
  "Đổi mật khẩu": "Change password", "Thay đổi mật khẩu tài khoản hiện tại": "Change the password for your current account", "Mở tài khoản & bảo mật →": "Open account & security →",
  "Quản lý thông tin tài khoản và thay đổi mật khẩu đăng nhập.": "Manage your account information and change your sign-in password.",
  "Họ và tên": "Full name", "Email đăng nhập": "Sign-in email", "Loại tài khoản": "Account type", "Trạng thái phiên": "Session status", "Đang đăng nhập": "Signed in",
  "Nhập mật khẩu hiện tại": "Enter current password", "Mật khẩu hiện tại": "Current password", "Mật khẩu mới": "New password", "Xác nhận mật khẩu mới": "Confirm new password", "Tối thiểu 8 ký tự": "At least 8 characters", "Nhập lại mật khẩu mới": "Re-enter new password", "Cập nhật mật khẩu": "Update password",
  "Nhập mật khẩu hiện tại, sau đó thiết lập mật khẩu mới.": "Enter your current password, then set a new password.",
  "▣ Bảo vệ tài khoản": "▣ Account protection", "Mật khẩu mới sẽ được băm bằng PBKDF2 trên trình duyệt trong bản demo. Khi triển khai thật, cần chuyển xác thực về máy chủ và quản lý phiên bằng cookie bảo mật.": "The new password is hashed with PBKDF2 in this browser demo. A production version should move authentication to a server and manage sessions with secure cookies.",
  "Chào bạn, hôm nay bạn cần gì?": "Hello! What can we help you with today?", "Theo dõi tiền của bạn, quản lý các khoản chi và mua sắm an toàn.": "Track your money, manage spending and shop safely.",
  "Tổng chi tiêu theo danh mục": "Spending by category", "Tháng này": "This month", "Tổng chi tiêu": "Total spending", "Ăn uống": "Food & dining", "Mua sắm": "Shopping", "Di chuyển": "Transport", "Khác": "Other",
  "Giao dịch gần đây": "Recent transactions", "Các khoản thu, chi mới nhất của bạn": "Your latest income and expenses", "Xem chi tiết →": "View details →",
  "Bạn muốn làm gì?": "What would you like to do?", "Truy cập nhanh các chức năng thường dùng": "Quick access to frequently used features",
  "Khám phá Shop": "Explore Shop", "Lướt xem sản phẩm từ nhiều cửa hàng": "Browse products from multiple stores", "Tìm sản phẩm bằng AI": "Find products with AI", "Mô tả nhu cầu hoặc tìm bằng hình ảnh": "Describe what you need or search by image", "Xem giỏ hàng": "View cart", "Kiểm tra sản phẩm bạn đã thêm": "Review the products you added", "Kiểm tra link trước khi mua": "Check a link before buying", "Dán link vào Trợ lý mua sắm AI để rà soát": "Paste a link into AI Shopping Assistant to review it",
  "Tài chính của bạn": "Your finances", "Các con số quan trọng trong chu kỳ tháng — không dùng biểu đồ gây rối mắt.": "Key figures for this monthly period — without distracting charts.", "Tổng tiền đang có": "Available balance", "Chi tiêu chu kỳ này": "Spending this period", "Số dư ngân sách còn lại": "Remaining budget", "So với chu kỳ trước": "Compared with previous period", "Chu kỳ trước": "Previous period", "Chu kỳ hiện tại": "Current period", "Chi tiêu đã giảm": "Spending decreased", "Chi tiêu đang tăng": "Spending is increasing", "Điều chỉnh ngân sách tháng": "Adjust monthly budget", "Lưu ngân sách": "Save budget", "Lịch sử thu chi": "Transaction history", "Các khoản phát sinh gần đây": "Recent transactions", "Ghi nhận một khoản chi": "Record an expense", "Ghi nhận khoản chi": "Record expense", "Nội dung": "Description", "Số tiền (VNĐ)": "Amount (VND)",
  "Lướt xem sản phẩm bạn yêu thích": "Browse products you may like", "Giỏ hàng của bạn": "Your cart", "Tiếp tục mua sắm": "Continue shopping", "Sản phẩm đã thêm": "Added products", "Tổng tiền tạm tính": "Estimated total", "Mua hàng": "Buy now",
  "Tìm món đồ phù hợp với bạn": "Find the right product for you", "Trò chuyện để tìm sản phẩm, gửi ảnh tham khảo và kiểm tra đường link trước khi mua.": "Chat to find products, upload reference images and check links before buying.", "Kiểm tra đường link": "Link checker", "Dán đường link sản phẩm": "Paste product link", "Kiểm tra": "Check", "Lịch sử kiểm tra link": "Link check history",
  "Doanh thu bán được": "Sales revenue", "Tổng chi phí bỏ ra": "Total costs", "Lợi nhuận tạm tính": "Estimated profit", "Tỷ suất lợi nhuận": "Profit margin", "Các khoản chi phí": "Expenses", "Kết quả kinh doanh": "Business results", "Cập nhật tài chính": "Update finances", "Cập nhật số liệu tài chính cửa hàng.": "Store financial data updated.",
  "Danh mục hàng hóa": "Product catalog", "Thêm mặt hàng": "Add product", "Chỉnh sửa mặt hàng": "Edit product", "Xóa mặt hàng": "Delete product", "Tồn kho": "Inventory", "Giá vốn": "Cost price", "Giá bán": "Sale price",
"Đơn hàng của cửa hàng": "Store orders", "Danh sách đơn hàng": "Order list", "Khách hàng": "Customer", "Trạng thái": "Status", "Xác nhận": "Confirm", "Chờ xử lý": "Pending", "Đang xử lý": "Processing", "Đang giao": "Shipping", "Hoàn tất": "Completed", "Đã nhận hàng": "Confirm receipt", "Yêu cầu hoàn tiền": "Request a refund", "Chờ cửa hàng xử lý": "Waiting for the store", "Bàn giao vận chuyển": "Hand to carrier", "Duyệt hoàn tiền": "Approve simulated refund", "Đã hoàn tiền": "Refunded", "Đánh giá": "Review", "Sửa đánh giá": "Edit review",
  "Chào mừng bạn": "Welcome", "Email": "Email", "Loại tài khoản": "Account type", "Nhập lại mật khẩu": "Re-enter password", "Đăng nhập để tiếp tục vào không gian của mình": "Sign in to continue to your workspace", "Đăng nhập": "Sign in", "Tạo tài khoản": "Create account", "Mật khẩu": "Password", "Nhập mật khẩu": "Enter password", "Tạo tài khoản và tiếp tục": "Create account and continue", "Đã có tài khoản?": "Already have an account?", "Chưa có tài khoản?": "Don't have an account?", "Tạo tài khoản mới": "Create a new account", "Hãy đăng nhập lại để tiếp tục.": "Please sign in again to continue.", "Mật khẩu mới cần có ít nhất 8 ký tự.": "The new password must be at least 8 characters.", "Mật khẩu mới và phần xác nhận không khớp.": "The new password and confirmation do not match.", "Mật khẩu mới phải khác mật khẩu hiện tại.": "The new password must be different from the current password.", "Không tìm thấy tài khoản đang đăng nhập.": "The signed-in account could not be found.", "Mật khẩu hiện tại không chính xác.": "The current password is incorrect.", "Đổi mật khẩu thành công. Lần đăng nhập tiếp theo hãy sử dụng mật khẩu mới.": "Password changed successfully. Use the new password the next time you sign in.", "Không thể đổi mật khẩu. Vui lòng thử lại.": "Unable to change password. Please try again."
};
Object.assign(APP_TRANSLATIONS, {
  "TRỢ LÝ AI": "AI ASSISTANT",
  "Phân tích thị trường": "Market insights",
  "Trợ lý phân tích thị trường": "Market intelligence assistant",
  "AI SELLER INTELLIGENCE / PHÂN TÍCH THỊ TRƯỜNG": "AI SELLER INTELLIGENCE / MARKET INSIGHTS",
  "Hiểu nhóm hàng, thương hiệu và nhu cầu đang nổi bật để đưa ra quyết định nhập hàng và phát triển danh mục.": "Understand product categories, brands and emerging demand to guide purchasing and assortment decisions.",
  "Phạm vi dữ liệu hiện tại": "Current data scope",
  "Các chỉ số bên dưới là dữ liệu mẫu để minh họa cách phân tích. Hệ thống chưa kết nối dữ liệu đơn hàng thực, dữ liệu khách hàng hoặc dữ liệu thị trường từ các sàn.": "The indicators below are sample data illustrating the analysis. The system is not yet connected to real orders, customer data or marketplace data.",
  "Nhóm hàng có nhu cầu cao": "Highest-demand category",
  "Thương hiệu nổi bật": "Notable brand",
  "Nhóm tăng nhanh": "Fastest-growing category",
  "Gợi ý cần xem xét": "Recommendations to review",
  "Khách hàng quan tâm lĩnh vực nào?": "Which categories are customers interested in?",
  "Tỷ trọng đơn hàng theo nhóm sản phẩm · ": "Order share by product category · ",
  "Nhóm hàng": "Categories",
  "Thương hiệu được quan tâm": "Brands receiving attention",
  "Phân bố nhu cầu theo thương hiệu trong bộ dữ liệu mẫu": "Demand by brand in the sample dataset",
  "Thương hiệu": "Brands",
  "Gợi ý hành động cho cửa hàng": "Action recommendations for your store",
  "Tham khảo trước khi quyết định nhập thêm hoặc thay đổi danh mục": "Review before restocking or changing your assortment",
  "Đề xuất tham khảo": "Suggested actions",
  "AI Market Assistant": "AI Market Assistant",
  "Trợ lý tư vấn nhập hàng và danh mục kinh doanh": "Assistant for inventory purchasing and assortment planning",
  "Nhóm hàng nào đang có nhu cầu cao nhất?": "Which product category has the highest demand?",
  "Thương hiệu nào nên cân nhắc nhập thêm?": "Which brands should I consider restocking?",
  "Mặt hàng nào nên cân nhắc ngừng bán?": "Which products should I consider discontinuing?",
  "Gợi ý kế hoạch nhập hàng cho cửa hàng nhỏ với vốn hạn chế.": "Suggest a restocking plan for a small store with limited capital.",
  "Hỏi AI về đề xuất này →": "Ask AI about this suggestion →",
  "Hỏi về xu hướng mua hàng, thương hiệu hoặc nhập hàng...": "Ask about purchase trends, brands or restocking...",
  "Dữ liệu minh họa": "Sample data",
  "Tăng": "Growing",
  "Ổn định": "Stable",
  "Giảm nhẹ": "Slight decline",
  "Thử nhập lô nhỏ": "Test with a small batch",
  "Phát triển tiếp": "Develop further",
  "Cân nhắc nhập thêm": "Review before restocking",
  "Rà soát, cân nhắc tiếp tục bán": "Review whether to keep selling",
  "Điện tử & phụ kiện": "Electronics & accessories",
  "Điện tử & gia dụng": "Electronics & home appliances",
  "Gia dụng thông minh": "Smart home & living",
  "Chăm sóc cá nhân": "Personal care",
  "Thời trang & phụ kiện": "Fashion & accessories",
  "Học tập & văn phòng": "Study & office",
  "Phụ kiện sạc & âm thanh": "Charging & audio accessories",
  "Thiết bị âm thanh": "Audio devices",
  "Phụ kiện máy tính": "Computer accessories",
  "Khách hàng demo": "Demo customer",
  "Lê Thị C": "Le T. C",
  "Phạm Quốc D": "Pham Q. D",
  "KHÔNG GIAN NGƯỜI MUA": "BUYER WORKSPACE", "KHÔNG GIAN NGƯỜI BÁN": "SELLER WORKSPACE",
  "Tài chính cá nhân": "Personal finance", "Giỏ hàng & đơn mua": "Cart & orders",
  "Dành cho bạn": "For you", "Nhiều cửa hàng · Nhiều nền tảng": "Multiple stores · Multiple platforms",
  "Khám phá nhiều mặt hàng từ các cửa hàng và nền tảng khác nhau trong cùng một nơi.": "Discover products from different stores and marketplaces in one place.",
  "Tất cả": "All", "Điện tử": "Electronics", "Phụ kiện": "Accessories", "Gia dụng": "Home & living", "Thời trang": "Fashion", "Học tập": "Study",
  "Sắp xếp theo": "Sort by", "Gợi ý cho bạn": "Recommended", "Bán chạy": "Best sellers", "Đánh giá cao": "Top rated", "Giá thấp đến cao": "Price: low to high", "Giá cao đến thấp": "Price: high to low",
  "Tìm kiếm sản phẩm": "Search products", "Không tìm thấy sản phẩm phù hợp. Hãy thử từ khóa hoặc danh mục khác.": "No matching products. Try another keyword or category.",
  "Giỏ hàng": "Cart", "Thêm vào giỏ hàng": "Add to cart", "Mua hàng": "Buy now", "Đã lưu sản phẩm vào danh sách yêu thích.": "Product added to favorites.", "Đã bỏ sản phẩm khỏi mục đã lưu.": "Product removed from favorites.",
  "Tìm sản phẩm phù hợp với bạn": "Find products that suit you", "Tìm kiếm sản phẩm bằng mô tả hoặc hình ảnh": "Search for products by description or image", "Tải ảnh sản phẩm": "Upload a product image", "Chọn ảnh": "Choose image", "Gửi": "Send",
  "Gợi ý tìm kiếm": "Search suggestions", "Mở trang tìm kiếm": "Open search page", "Lịch sử tìm kiếm": "Search history", "Lịch sử kiểm tra gần đây": "Recent link checks",
  "Tài chính của bạn": "Your finances", "Tài chính cửa hàng": "Store finances", "Doanh thu, chi phí & lợi nhuận": "Revenue, costs & profit", "Theo dõi tiền bán được, khoản đã bỏ ra và lợi nhuận tạm tính trong kỳ.": "Track sales revenue, expenses and estimated profit for the current period.",
  "Tổng giá trị hàng đã bán": "Total value of goods sold", "Giá vốn + chi phí vận hành": "Cost of goods + operating expenses", "Lợi nhuận / doanh thu": "Profit / revenue", "Chi phí nhập hàng / giá vốn": "Inventory purchase cost / cost of goods", "Chi phí vận hành": "Operating expenses", "Tổng chi phí": "Total expenses", "Trừ chi phí": "Less expenses", "Lợi nhuận": "Profit",
  "Cập nhật chi phí cửa hàng": "Update store expenses", "Điều chỉnh số liệu mẫu để xem lợi nhuận thay đổi": "Adjust sample figures to see how profit changes", "Doanh thu bán được (VNĐ)": "Sales revenue (VND)", "Chi phí nhập hàng / giá vốn (VNĐ)": "Inventory cost / cost of goods (VND)", "Chi phí vận hành (VNĐ)": "Operating expenses (VND)",
  "Tổng quan cửa hàng": "Store overview", "Theo dõi doanh thu, chi phí và lợi nhuận để kiểm soát hoạt động kinh doanh.": "Track revenue, expenses and profit to manage your business.", "Quản lý hàng hóa": "Manage products", "Hàng hóa cần chú ý": "Products needing attention", "Các mặt hàng sắp hết số lượng": "Products running low on stock", "Đơn hàng mới": "New orders", "Những đơn cần cửa hàng xử lý": "Orders that need store attention", "Xem danh mục →": "View catalog →", "Tất cả →": "View all →",
  "Danh mục sản phẩm": "Product catalog", "Danh mục hàng hóa của cửa hàng": "Store product catalog", "Thêm mặt hàng mới": "Add a new product", "Nhập thông tin sản phẩm và chi phí nhập hàng": "Enter product details and purchase cost", "Tên mặt hàng": "Product name", "Danh mục": "Category", "Giá nhập (VNĐ)": "Purchase price (VND)", "Giá bán (VNĐ)": "Sale price (VND)", "Số lượng tồn kho": "Stock quantity", "Mã hàng (SKU)": "Product code (SKU)", "Mô tả ngắn": "Short description", "Thêm vào danh mục": "Add to catalog", "Lưu thay đổi": "Save changes", "Hủy": "Cancel", "Sửa": "Edit", "Xóa": "Delete",
  "Tổng đơn trong danh sách": "Total listed orders", "Đơn mẫu đang hiển thị": "Sample orders shown", "Cần kiểm tra và xác nhận": "Needs review and confirmation", "Đang vận chuyển đến khách": "Being delivered to customer", "Theo dõi yêu cầu mua, xác nhận và cập nhật trạng thái xử lý.": "Track purchase requests, confirm orders and update fulfillment status.", "MÃ ĐƠN": "ORDER ID", "KHÁCH HÀNG": "CUSTOMER", "SẢN PHẨM": "PRODUCT", "GIÁ TRỊ": "ORDER TOTAL", "NGÀY ĐẶT": "ORDER DATE", "THAO TÁC": "ACTIONS", "Đã cập nhật": "Updated",
  "Tài khoản & bảo mật": "Account & security", "Bảo mật đang được bật": "Security is enabled", "Đã bật": "Enabled", "Đang tắt": "Disabled", "Đã lưu": "Saved", "Cập nhật thành công": "Updated successfully",
  "Mật khẩu mới cần có ít nhất 8 ký tự.": "The new password must be at least 8 characters.", "Mật khẩu mới và phần xác nhận không khớp.": "The new password and confirmation do not match.", "Mật khẩu mới phải khác mật khẩu hiện tại.": "The new password must be different from the current password.", "Không tìm thấy tài khoản đang đăng nhập.": "The signed-in account could not be found.", "Mật khẩu hiện tại không chính xác.": "The current password is incorrect.", "Đổi mật khẩu thành công. Lần đăng nhập tiếp theo hãy sử dụng mật khẩu mới.": "Password changed successfully. Use the new password the next time you sign in.", "Không thể đổi mật khẩu. Vui lòng thử lại.": "Unable to change password. Please try again.",
  "Mua sắm và kinh doanh": "Shopping and business", "an tâm hơn mỗi ngày.": "with greater peace of mind.", "Mỗi lần mở lại trang web, bạn sẽ cần đăng nhập lại. Không lưu trạng thái đăng nhập trên thiết bị sau khi thoát.": "You must sign in again each time you reopen the app. Your signed-in state is not kept after leaving.",
  "Tài khoản riêng cho người mua và người bán": "Separate accounts for buyers and sellers", "Yêu cầu đăng nhập lại sau khi mở ứng dụng": "Sign-in required each time the app opens", "Dữ liệu demo được phân tách theo tài khoản trên trình duyệt": "Demo data is separated by account in this browser",
  "Trợ lý mua sắm và an toàn": "Shopping and safety assistant", "Quét rủi ro lừa đảo": "Fraud risk scan", "Phân tích link hoặc nội dung đáng ngờ trước khi phản hồi.": "Check suspicious links or messages before responding.", "Bạn muốn kiểm tra gì?": "What would you like to check?", "Tin nhắn / nội dung": "Message / text", "Ảnh chụp đơn hàng hoặc tin nhắn": "Order or message screenshot", "Dán phần chữ đã trích xuất từ ảnh để phân tích.": "Paste the text extracted from the image to analyze it.", "Dán nội dung cần phân tích": "Paste content to analyze", "Dán tin nhắn, đường link hoặc nội dung đáng ngờ...": "Paste a message, link or suspicious content...", "Chọn ảnh để xem trước": "Choose an image to preview", "Ảnh được chọn để quét": "Selected image for review", "Nội dung đã trích xuất từ ảnh": "Text extracted from image", "Dán phần chữ đã OCR. Hãy che số điện thoại, email và số tài khoản trước khi gửi.": "Paste OCR text. Mask phone numbers, email addresses and account numbers before sending.", "Ảnh chỉ xem trên thiết bị và không được tải lên. Chức năng OCR tự động chưa được tích hợp.": "The image stays on this device and is not uploaded. Automatic OCR is not available yet.", "Phân tích rủi ro": "Analyze risk", "Phân tích nội dung ảnh": "Analyze image text", "Phân tích tin nhắn": "Analyze message", "Kiểm tra đường link": "Check link", "Mức độ rủi ro": "RISK LEVEL", "Vì sao có điểm này?": "Why this score?", "Nên làm gì?": "What should I do?", "Đánh giá hiện dùng bộ quy tắc trên máy chủ.": "This result currently uses server side rules.", "Lịch sử quét rủi ro": "Risk scan history", "Các lần quét gần đây của tài khoản này": "Recent scans for this account", "Lịch sử quét sẽ xuất hiện tại đây sau lần phân tích đầu tiên.": "Your scans will appear here after the first analysis.", "Chưa có nội dung nào được quét.": "No content has been scanned yet.", "Đường link": "Link", "Ảnh chụp": "Screenshot", "Đã quét": "Scanned", "Đang phân tích nội dung…": "Analyzing content…", "Hãy dán phần chữ đã trích xuất từ ảnh để phân tích.": "Paste the text extracted from the image to analyze it.", "Hãy nhập nội dung cần phân tích.": "Enter content to analyze.", "Chọn ảnh hợp lệ có dung lượng tối đa 8 MB.": "Choose a valid image no larger than 8 MB.", "Không thể mở ảnh trên thiết bị này.": "This image could not be opened on this device.", "Không tải được lịch sử quét:": "Could not load scan history:",
  "Email chưa đúng định dạng.": "The email format is invalid.", "Vui lòng nhập họ tên hợp lệ.": "Please enter a valid full name.", "Mật khẩu cần có ít nhất 8 ký tự.": "Password must be at least 8 characters.", "Hai lần nhập mật khẩu không khớp.": "The passwords do not match.", "Mật khẩu không chính xác. Vui lòng thử lại.": "Incorrect password. Please try again.", "Không tìm thấy tài khoản này trên trình duyệt. Kiểm tra email hoặc tạo tài khoản mới.": "This account was not found in this browser. Check the email or create a new account.",
  "Đã thêm mặt hàng mới vào danh mục.": "New product added to the catalog.", "Đã cập nhật thông tin mặt hàng.": "Product details updated.", "Đã xóa mặt hàng khỏi danh mục.": "Product removed from the catalog.", "Đã cập nhật số liệu tài chính cửa hàng.": "Store financial data updated."
});

const APP_TRANSLATIONS_REVERSE = Object.fromEntries(Object.entries(APP_TRANSLATIONS).map(([vi, en]) => [en, vi]));

function applyTranslations() {
  const language = state.preferences?.language === "en" ? "en" : "vi";
  const dictionary = language === "en" ? APP_TRANSLATIONS : APP_TRANSLATIONS_REVERSE;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const original = node.nodeValue;
    const trimmed = original.trim();
    if (!trimmed) return;
    if (dictionary[trimmed]) {
      node.nodeValue = original.replace(trimmed, dictionary[trimmed]);
    }
  });
  const attrTranslations = language === "en" ? APP_TRANSLATIONS : APP_TRANSLATIONS_REVERSE;
  document.querySelectorAll("input[placeholder], textarea[placeholder], button[title], button[aria-label], select[aria-label]").forEach(element => {
    ["placeholder", "title", "aria-label"].forEach(attribute => {
      const value = element.getAttribute(attribute);
      if (value && attrTranslations[value]) element.setAttribute(attribute, attrTranslations[value]);
    });
  });
}

function setAccountFormMessage(message, isError = true) {
  const node = document.getElementById("changePasswordMessage");
  if (!node) return;
  node.textContent = message;
  node.className = `auth-form-message ${isError ? "error" : "success"}`;
  node.hidden = false;
  applyTranslations();
}

async function handlePasswordChange(form) {
  const data = new FormData(form);
  const currentPassword = String(data.get("currentPassword") || "");
  const newPassword = String(data.get("newPassword") || "");
  const confirmPassword = String(data.get("confirmNewPassword") || "");

  if (newPassword.length < 8) return setAccountFormMessage("Mật khẩu mới cần có ít nhất 8 ký tự.");
  if (newPassword !== confirmPassword) return setAccountFormMessage("Mật khẩu mới và phần xác nhận không khớp.");
  if (currentPassword === newPassword) return setAccountFormMessage("Mật khẩu mới phải khác mật khẩu hiện tại.");

  const email = authSession.account?.email?.toLowerCase();
  const accounts = getAccounts();
  const index = accounts.findIndex(account => account.email.toLowerCase() === email);
  if (index < 0) return setAccountFormMessage("Không tìm thấy tài khoản đang đăng nhập.");

  const account = accounts[index];
  try {
    const currentHash = await derivePasswordHash(currentPassword, base64ToBytes(account.salt));
    if (!constantTimeEqual(currentHash, account.passwordHash)) {
      return setAccountFormMessage("Mật khẩu hiện tại không chính xác.");
    }

    const newSalt = crypto.getRandomValues(new Uint8Array(16));
    const newHash = await derivePasswordHash(newPassword, newSalt);
    accounts[index] = {
      ...account,
      salt: bytesToBase64(newSalt),
      passwordHash: newHash,
      passwordUpdatedAt: new Date().toISOString()
    };
    saveAccounts(accounts);
    form.reset();
    setAccountFormMessage("Đổi mật khẩu thành công. Lần đăng nhập tiếp theo hãy sử dụng mật khẩu mới.", false);
  } catch (error) {
    setAccountFormMessage(error.message || "Không thể đổi mật khẩu. Vui lòng thử lại.");
  }
}

function render() {
  const pageMap = state.role === "buyer"
    ? { overview: buyerOverview, shop: shopPage, shopping: shoppingPage, finance: buyerFinance, orders: buyerOrders, offers: offersPage, settings: settingsPage, account: accountPage, profile: profilePage }
    : { overview: sellerOverview, inventory: inventoryPage, orders: sellerOrders, finance: sellerFinance, insights: sellerInsightsPage, settings: settingsPage, account: accountPage, profile: profilePage };

  if (!pageMap[state.page]) state.page = "overview";
  renderSidebar();
  document.getElementById("content").innerHTML = pageMap[state.page]() + (state.role === "buyer" ? mobileTabbar() : "");
  syncShopHeroCarousel();
  document.getElementById("breadcrumbCurrent").textContent = titles()[state.page];
  updateBalanceVisibilityControl();
  updateTopbarShortcuts();
  document.getElementById("sidebar").classList.remove("mobile-open");
  applyAppPreferences();
  applyTranslations();
  saveState();
  if (state.role === "buyer" && state.page === "shop" && shopCatalogStatus === "idle") {
    void loadMarketplaceProducts();
  }
}

function updateTopbarShortcuts() {
  const cartButton = document.getElementById("cartShortcutButton");
  const cartCount = document.getElementById("cartShortcutCount");
  const count = cartItemCount();
  if (cartButton) cartButton.hidden = state.role !== "buyer";
  if (cartCount) {
    cartCount.textContent = count > 99 ? "99+" : String(count);
    cartCount.hidden = count === 0;
  }

  const notifications = Array.isArray(state.notifications) ? state.notifications : [];
  const dot = document.getElementById("notificationDot");
  const countLabel = document.getElementById("notificationCount");
  if (dot) dot.hidden = notifications.length === 0;
  if (countLabel) countLabel.textContent = String(notifications.length);
  renderNotificationList();
}

function renderNotificationList() {
  const list = document.getElementById("notificationList");
  if (!list) return;
  const notifications = Array.isArray(state.notifications) ? state.notifications : [];
  list.innerHTML = notifications.length
    ? notifications.map(item => `
      <article class="notification-item ${item.read ? "read" : "unread"}">
        <span class="notification-item-dot" aria-hidden="true"></span>
        <div><b>${esc(item.title || "Thông báo")}</b><p>${esc(item.message || "")}</p>${item.time ? `<small>${esc(item.time)}</small>` : ""}</div>
      </article>`).join("")
    : `<div class="notification-empty"><span aria-hidden="true">♧</span><b>Chưa có thông báo</b><p>Khi có cập nhật mới, thông báo sẽ xuất hiện tại đây.</p></div>`;
}

function updateBalanceVisibilityControl() {
  const button = document.getElementById("balanceVisibilityButton");
  const hidden = financialDataHidden();
  if (button) {
    button.setAttribute("aria-label", hidden ? "Hiện số tiền" : "Ẩn số tiền");
    button.setAttribute("title", hidden ? "Hiện số tiền" : "Ẩn số tiền");
    button.setAttribute("aria-pressed", String(hidden));
    button.innerHTML = hidden
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7s-1.1 2.1-3.1 3.8M6.2 6.3C3.5 8.1 2 12 2 12s3.6 7 10 7a10.7 10.7 0 0 0 3-.4"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  }
  document.querySelectorAll("[data-money-input]").forEach(input => {
    input.dataset.visibleType ||= input.type;
    input.type = hidden ? "password" : input.dataset.visibleType;
    input.readOnly = hidden;
  });
}

function toast(message, error = false) {
  const region = document.getElementById("toastRegion");
  const node = document.createElement("div");
  node.className = `toast ${error ? "error" : ""}`;
  node.textContent = message;
  region.appendChild(node);
  window.setTimeout(() => node.remove(), 3200);
}

function go(page) {
  if (!titles()[page]) return;
  state.page = page;
  state.editingProductId = null;
  render();
  if (page === "shop") loadMarketplaceProducts();
  if (page === "profile") window.loadPrivacyProfile?.();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showModal(title, text, summary, onConfirm, confirmText = "Tôi xác nhận") {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalText").textContent = text;
  document.getElementById("modalSummary").textContent = summary;
  document.getElementById("modalConfirm").textContent = confirmText;
  const backdrop = document.getElementById("modalBackdrop");
  backdrop.classList.add("open");
  backdrop.setAttribute("aria-hidden", "false");
  document.getElementById("modalConfirm").onclick = () => {
    closeModal();
    if (typeof onConfirm === "function") onConfirm();
  };
}

function closeModal() {
  const backdrop = document.getElementById("modalBackdrop");
  backdrop.classList.remove("open");
  backdrop.classList.remove("product-detail-open");
  backdrop.setAttribute("aria-hidden", "true");
  backdrop.querySelector(".modal")?.classList.remove("shopping-product-detail-modal");
  window.activeShoppingProductDetail = null;
}

function findSearchTerms(text) {
  return text
    .replace(/^(mình|tôi|em|anh|chị)?\s*(muốn|cần|tìm|mua|kiếm)\s*/i, "")
    .replace(/(giúp mình|giúp tôi|nhé|với|ạ)$/i, "")
    .trim() || text.trim();
}

function sendShoppingMessage(text) {
  const query = text.trim();
  if (!query) return;
  if (typeof window.sendShoppingAssistantMessage === "function") {
    window.sendShoppingAssistantMessage(query);
    return;
  }
  state.chatMessages.push({ from: "user", text: query });
  const terms = findSearchTerms(query);
  state.shoppingQuery = terms;
  state.chatMessages.push({
    from: "ai",
    text: `Mình đã hiểu nhu cầu: “${terms}”. Đây là các gợi ý trong danh mục hiện có. Sản phẩm sàn hiện là dữ liệu minh họa, chưa phải giá hay tồn kho trực tiếp.`,
    products: getShoppingProductRecommendations(query)
  });
  render();
}

function renderLinkResult(result) {
  const host = document.getElementById("linkCheckResult");
  if (!host) return;
  const icon = { normal: "✓", warning: "!", high: "⚠", invalid: "×" }[result.level] || "!";
  host.className = `link-result visible ${result.level}`;
  host.innerHTML = `
    <div class="result-header"><span class="result-icon">${icon}</span><div><b>${esc(result.title)}</b><small>${esc(result.subtitle)}</small></div></div>
    ${result.hostname ? `<div class="result-domain"><span>Tên miền</span><strong>${esc(result.hostname)}</strong></div>` : ""}
    <ul>${(result.findings || []).map(item => `<li>${esc(item)}</li>`).join("")}</ul>
    <p class="result-disclaimer">Kết quả chỉ sàng lọc cấu trúc URL, không xác nhận website an toàn tuyệt đối hoặc uy tín của người bán. Chưa kết nối cơ sở dữ liệu chống lừa đảo.</p>`;
}

function analyzeLink(input) {
  const raw = input.trim();
  const invalid = (title, subtitle, findings = []) => ({ level: "invalid", title, subtitle, findings });
  if (!raw) return invalid("Bạn chưa nhập đường link", "Dán URL cần kiểm tra vào ô phía trên.");
  if (raw.length > 2048) return invalid("Đường link quá dài", "Vui lòng kiểm tra lại địa chỉ.");
  if (!/^https?:\/\//i.test(raw)) return invalid("Đường link chưa hợp lệ", "URL phải bắt đầu bằng https:// hoặc http://.", ["Ví dụ: https://example.com/san-pham"]);

  let url;
  try { url = new URL(raw); } catch { return invalid("Không đọc được đường link", "URL không đúng định dạng."); }
  if (!(["http:", "https:"].includes(url.protocol))) return invalid("Giao thức không được hỗ trợ", "Chỉ nhận HTTP hoặc HTTPS.");

  const host = url.hostname.toLowerCase();
  const findings = [];
  let level = "normal";
  // Fixed demo cases: reserved example domains are used so the user can try
  // one clearly safe-looking URL and one URL that deliberately triggers a warning.
  if (host === "example.com" && url.protocol === "https:" && url.pathname === "/mmd-demo-safe") {
    return {
      level: "normal",
      title: "An toàn theo kịch bản demo",
      subtitle: "Link mẫu không có dấu hiệu rủi ro trong bài kiểm tra minh họa.",
      hostname: host,
      findings: ["Đây là tên miền ví dụ dành riêng cho tài liệu; kết quả không xác minh website thật."]
    };
  }
  if (host === "example.com" && url.protocol === "http:" && url.pathname === "/mmd-demo-risk" && url.searchParams.has("redirect")) {
    return {
      level: "warning",
      title: "Cảnh báo: link có dấu hiệu bất thường (demo)",
      subtitle: "Mẫu này cố ý dùng HTTP và chuyển hướng sang tên miền khác.",
      hostname: host,
      findings: ["Kết nối không dùng HTTPS.", "Link có tham số chuyển hướng sang một tên miền khác.", "Đây chỉ là tình huống minh họa, không phải website lừa đảo thật."]
    };
  }
  const shorteners = ["bit.ly", "tinyurl.com", "t.co", "cutt.ly", "rebrand.ly", "shorturl.at", "is.gd", "ow.ly", "buff.ly", "rb.gy"];
  if (url.username || url.password) {
    findings.push("URL chứa thông tin đăng nhập trong địa chỉ. Không nên sử dụng link này.");
    level = "high";
  }
  if (url.protocol === "http:") {
    findings.push("Website dùng HTTP, không có mã hóa TLS như HTTPS.");
    if (level !== "high") level = "warning";
  } else {
    findings.push("URL dùng HTTPS; điều này không tự chứng minh website đáng tin cậy.");
  }
  if (shorteners.includes(host)) {
    findings.push("Đây là link rút gọn, đích đến thật đang bị ẩn.");
    if (level !== "high") level = "warning";
  }
  if (host.split(".").some(part => part.startsWith("xn--"))) {
    findings.push("Tên miền có thành phần Punycode, cần kiểm tra nguy cơ giả mạo ký tự.");
    if (level !== "high") level = "warning";
  }
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host === "localhost" || host.endsWith(".local")) {
    findings.push("Địa chỉ dùng IP hoặc máy chủ nội bộ thay vì tên miền thương mại thông thường.");
    if (level !== "high") level = "warning";
  }
  const redirectKeys = ["url", "redirect", "redirect_url", "next", "target", "dest", "destination", "continue", "return"];
  for (const [key, value] of url.searchParams.entries()) {
    if (!redirectKeys.includes(key.toLowerCase())) continue;
    try {
      const target = new URL(value, url.origin);
      if (target.hostname !== host) {
        findings.push("URL có tham số chuyển hướng sang tên miền khác.");
        if (level !== "high") level = "warning";
        break;
      }
    } catch {
      findings.push("URL có tham số chuyển hướng khó xác minh.");
      if (level !== "high") level = "warning";
      break;
    }
  }
  const titlesByLevel = {
    normal: ["Chưa thấy dấu hiệu bất thường cơ bản", "Chỉ phân tích cấu trúc URL, chưa xác minh danh tiếng website."],
    warning: ["Cần thận trọng với đường link này", "Có một hoặc nhiều dấu hiệu cần kiểm tra thêm."],
    high: ["Phát hiện dấu hiệu rủi ro cao", "Không nên truy cập hoặc nhập thông tin cá nhân." ]
  };
  return { level, title: titlesByLevel[level][0], subtitle: titlesByLevel[level][1], hostname: host, findings };
}

function updateInventorySearch(query) {
  const body = document.getElementById("inventoryRows");
  if (!body) return;
  const q = query.toLowerCase();
  const filtered = state.seller.products.filter(p => `${p.name} ${p.category} ${p.sku}`.toLowerCase().includes(q));
  const periodDays = Number(state.seller.inventoryPeriod) || 30;
  body.innerHTML = filtered.length ? filtered.map(p => productRow(p, periodDays)).join("") : `<tr><td colspan="8"><div class="empty-state">Không tìm thấy mặt hàng phù hợp.</div></td></tr>`;
}

// ----------------- Event handling -----------------
document.addEventListener("click", event => {
  const claimVoucherButton = event.target.closest("[data-claim-voucher]");
  if (claimVoucherButton) {
    const voucher = voucherById(claimVoucherButton.dataset.claimVoucher);
    if (!voucher) return;
    state.savedVouchers = [...new Set([...(state.savedVouchers || []), voucher.id])];
    saveState();
    render();
    toast(`Đã lưu mã ${voucher.code}. Có thể áp dụng tại giỏ hàng.`);
    return;
  }

  const heroDot = event.target.closest("[data-shop-hero-slide]");
  if (heroDot) {
    showShopHeroSlide(Number(heroDot.dataset.shopHeroSlide));
    if (shopHeroCarouselTimer) {
      window.clearInterval(shopHeroCarouselTimer);
      shopHeroCarouselTimer = window.setInterval(() => showShopHeroSlide(shopHeroSlideIndex + 1), 5000);
    }
    return;
  }

  const shopSearchButton = event.target.closest("[data-shop-search]");
  if (shopSearchButton) {
    document.getElementById("shopSearchInput")?.focus();
    updateShopGrid();
    return;
  }

  const shopExploreButton = event.target.closest("[data-shop-scroll]");
  if (shopExploreButton) {
    document.getElementById("shopToolbarPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("shopSearchInput")?.focus({ preventScroll: true });
    return;
  }

  if (event.target.closest("#balanceVisibilityButton")) {
    state.preferences.hideBalances = !financialDataHidden();
    render();
    document.getElementById("balanceVisibilityButton")?.focus();
    toast(state.preferences.hideBalances ? "Đã ẩn các số tiền trong workspace." : "Đã hiện các số tiền trong workspace.");
    return;
  }

  const removePaymentMethod = event.target.closest("[data-remove-payment-method]");
  if (removePaymentMethod) {
    const methodId = removePaymentMethod.dataset.removePaymentMethod;
    state.paymentMethods = (state.paymentMethods || []).filter(method => String(method.id) !== methodId);
    render();
    toast("Đã xóa phương thức thanh toán demo.");
    return;
  }

  const visibilityButton = event.target.closest("[data-money-visibility]");
  if (visibilityButton) {
    const key = visibilityButton.dataset.moneyVisibility;
    if (hiddenBuyerStats.has(key)) hiddenBuyerStats.delete(key);
    else hiddenBuyerStats.add(key);
    render();
    document.querySelector(`[data-money-visibility="${key}"]`)?.focus();
    return;
  }
  if (event.target.closest("#profileEditButton, #profileEditButtonInline")) {
    profileUiState.editing = true;
    render();
    document.querySelector("#profileEditForm input[name='fullName']")?.focus();
    return;
  }
  if (event.target.closest("#profileCancelButton")) {
    profileUiState.editing = false;
    profileUiState.error = "";
    render();
    return;
  }
  if (event.target.closest("#toggleProfilePrivacy")) {
    profileUiState.privacyVisible = !profileUiState.privacyVisible;
    render();
    document.getElementById("toggleProfilePrivacy")?.focus();
    return;
  }
  if (event.target.closest("#profileRetryButton")) {
    window.loadPrivacyProfile?.(true);
    return;
  }

  if (event.target.closest("#pfSpendNotMe")) {
    const item = state.pendingBuyerSpend;
    if (item) state.buyer.flaggedTransactions.unshift({ ...item, date: new Date().toLocaleString("vi-VN") });
    state.pendingBuyerSpend = null;
    closeModal();
    saveState();
    toast("Đã ghi nhận khoản chi cần kiểm tra. Nếu đây là giao dịch thật, hãy liên hệ ngân hàng.", true);
    return;
  }
  if (event.target.closest("#pfSpendYes")) { showSpendAuthChoice(); return; }
  if (event.target.closest("#pfAuthPassword")) { showSpendPassword(); return; }
  if (event.target.closest("#pfAuthFace")) { showSpendFaceDemo(); return; }
  if (event.target.closest("#pfFaceDemoConfirm")) { completePendingBuyerSpend(); return; }

  const pageButton = event.target.closest("[data-page], [data-go]");
  if (pageButton) {
    const page = pageButton.dataset.page || pageButton.dataset.go;
    go(page);
    return;
  }

  const editButton = event.target.closest("[data-edit-product]");
  if (editButton) {
    state.editingProductId = Number(editButton.dataset.editProduct);
    state.showProductForm = false;
    render();
    return;
  }

  const restockButton = event.target.closest("[data-restock-product]");
  if (restockButton) {
    const id = Number(restockButton.dataset.restockProduct);
    const product = state.seller.products.find(item => item.id === id);
    if (!product) return;
    setCustomModal(`
      <button class="modal-close" id="modalClose" type="button" aria-label="Đóng">×</button>
      <div class="modal-icon">＋</div>
      <div class="eyebrow">NHẬP KHO</div>
      <h2>Ghi nhận nhập thêm hàng</h2>
      <p>${esc(product.name)} · Tồn hiện tại: ${product.stock} sản phẩm</p>
      <form id="restockProductForm" data-product-id="${product.id}">
        <label class="restock-modal-label">Số lượng nhập thêm<input id="restockQuantity" name="quantity" type="number" min="1" max="1000000" step="1" required placeholder="Nhập số lượng"></label>
        <div class="modal-actions"><button class="button button-quiet" type="button" id="modalCancel">Hủy</button><button class="button button-primary" type="submit">Xác nhận nhập kho</button></div>
      </form>
    `);
    return;
  }

  const deleteButton = event.target.closest("[data-delete-product]");
  if (deleteButton) {
    const id = Number(deleteButton.dataset.deleteProduct);
    const product = state.seller.products.find(p => p.id === id);
    if (!product) return;
    showModal("Xóa mặt hàng?", "Mặt hàng sẽ bị xóa khỏi danh mục demo của cửa hàng.", `${product.name} · Tồn kho: ${product.stock}`, () => {
      state.seller.products = state.seller.products.filter(p => p.id !== id);
      state.editingProductId = null;
      render();
      toast("Đã xóa mặt hàng khỏi danh mục.");
    }, "Xóa mặt hàng");
    return;
  }

  if (event.target.closest("#toggleProductForm")) {
    state.showProductForm = !state.showProductForm;
    state.editingProductId = null;
    render();
    return;
  }

  if (event.target.closest("[data-cancel-edit]")) {
    state.editingProductId = null;
    state.showProductForm = false;
    render();
    return;
  }

  const acceptButton = event.target.closest("[data-accept-order]");
  if (acceptButton) {
    const order = state.seller.orders.find(o => o.id === acceptButton.dataset.acceptOrder);
    if (!order) return;
    showModal("Xác nhận đơn hàng", "Bạn xác nhận cửa hàng sẽ tiếp nhận và xử lý đơn này?", `${order.id} · ${order.customer} · ${money(order.total)}`, () => {
      if (order.paymentStatus === "Thanh toán mô phỏng" && window.acceptPersistedDemoOrder) {
        window.acceptPersistedDemoOrder(order.id);
        return;
      }
      order.status = "Đang xử lý";
      state.seller.ordersPending = Math.max(0, state.seller.ordersPending - 1);
      render();
      toast("Đã cập nhật trạng thái đơn hàng.");
    }, "Xác nhận đơn");
    return;
  }

  const addToCartButton = event.target.closest("[data-shop-add]");
  if (addToCartButton) {
    addShopProductToCart(addToCartButton.dataset.shopAdd);
    return;
  }

  const chatProductButton = event.target.closest("[data-chat-product-add]");
  if (chatProductButton) {
    addShopProductToCart(chatProductButton.dataset.chatProductAdd);
    return;
  }

  const previousDetailImage = event.target.closest("[data-chat-detail-prev]");
  if (previousDetailImage) {
    const session = window.activeShoppingProductDetail;
    if (session) { session.index -= 1; updateShoppingProductDetailGallery(session); }
    return;
  }
  const nextDetailImage = event.target.closest("[data-chat-detail-next]");
  if (nextDetailImage) {
    const session = window.activeShoppingProductDetail;
    if (session) { session.index += 1; updateShoppingProductDetailGallery(session); }
    return;
  }
  const productPreview = event.target.closest("[data-chat-product-open]");
  if (productPreview) {
    openShoppingProductDetails(productPreview.dataset.chatProductOpen);
    return;
  }
  const productCard = event.target.closest("[data-chat-product-card]");
  if (productCard && !event.target.closest("button, a")) {
    openShoppingProductDetails(productCard.dataset.chatProductCard);
    return;
  }

  const buyDemoButton = event.target.closest("[data-shop-buy]");
  if (buyDemoButton) {
    addShopProductToCart(buyDemoButton.dataset.shopBuy, { buyNow: true });
    return;
  }

  const chatBuyButton = event.target.closest("[data-chat-product-buy]");
  if (chatBuyButton) {
    closeModal();
    addShopProductToCart(chatBuyButton.dataset.chatProductBuy, { buyNow: true });
    return;
  }

  if (event.target.closest("#openSimulatedCheckoutButton")) {
    openSimulatedCheckout();
    return;
  }

  if (event.target.closest("#clearShoppingChatButton")) {
    if (!window.confirm("Xóa toàn bộ lịch sử trò chuyện với Trợ lý mua sắm AI?")) return;
    state.chatMessages = structuredClone(defaultState.chatMessages);
    saveState();
    render();
    toast("Đã xóa lịch sử chat.");
    return;
  }

  const removeCartButton = event.target.closest("[data-cart-remove]");
  if (removeCartButton) {
    const index = Number(removeCartButton.dataset.cartRemove);
    if (Number.isInteger(index) && state.cart[index]) {
      const [removed] = state.cart.splice(index, 1);
      saveState();
      render();
      toast(`Đã xóa “${removed.name}” khỏi giỏ hàng.`);
    }
    return;
  }

  const shopCategoryButton = event.target.closest("[data-shop-category]");
  if (shopCategoryButton) {
    state.shopCategory = shopCategoryButton.dataset.shopCategory;
    render();
    return;
  }

  const shopPlatformButton = event.target.closest("[data-shop-platform]");
  if (shopPlatformButton) {
    state.shopPlatform = shopPlatformButton.dataset.shopPlatform || "all";
    render();
    return;
  }

  if (event.target.closest("#shopRefreshProducts")) {
    loadMarketplaceProducts(true);
    return;
  }

  if (event.target.closest("#shopLinkProductButton")) {
    const form = document.getElementById("shopLinkProductForm");
    if (form) {
      form.hidden = !form.hidden;
      if (!form.hidden) document.getElementById("shopProductUrlInput")?.focus();
    }
    return;
  }

  const shopSaveButton = event.target.closest("[data-shop-save]");
  if (shopSaveButton) {
    const productId = shopSaveButton.dataset.shopSave;
    const saved = state.shopSavedIds.includes(productId);
    state.shopSavedIds = saved
      ? state.shopSavedIds.filter(id => id !== productId)
      : [...state.shopSavedIds, productId];
    saveState();
    render();
    toast(saved ? "Đã bỏ sản phẩm khỏi mục đã lưu." : "Đã lưu sản phẩm vào danh sách yêu thích.");
    return;
  }

  const prompt = event.target.closest("[data-prompt]");
  if (prompt) {
    sendShoppingMessage(prompt.dataset.prompt);
    return;
  }

  if (event.target.closest("#modalClose") || event.target.closest("#modalCancel") || event.target.id === "modalBackdrop") {
    closeModal();
  }
});

document.addEventListener("change", event => {
  if (event.target.id === "cartVoucherSelect") {
    const voucherId = event.target.value;
    if (!voucherId) {
      state.appliedVoucherId = "";
      saveState();
      render();
      toast("Đã bỏ voucher khỏi giỏ hàng.");
      return;
    }
    const pricing = cartVoucherPricing(selectedCartItems(), voucherId);
    if (pricing.reason || !pricing.discount) {
      toast(pricing.reason || "Voucher chưa áp dụng được cho đơn này.", true);
      render();
      return;
    }
    state.appliedVoucherId = voucherId;
    saveState();
    render();
    toast(`Đã áp dụng ${pricing.voucher.code}, giảm ${money(pricing.discount)}.`);
    return;
  }

  if (event.target.matches("[data-cart-select]")) {
    const index = Number(event.target.dataset.cartSelect);
    if (Number.isInteger(index) && state.cart[index]) {
      state.cart[index].selected = event.target.checked;
      saveState();
      render();
    }
    return;
  }
  if (event.target.id === "cartSelectAll") {
    state.cart.forEach(item => { item.selected = event.target.checked; });
    saveState();
    render();
    return;
  }
  if (event.target.id !== "profileAvatarInput") return;
  const file = event.target.files?.[0];
  if (!file) return;
  const message = document.getElementById("profileFormMessage");
  const fail = text => {
    if (message) { message.textContent = text; message.className = "profile-form-message error"; message.hidden = false; applyTranslations(); }
    event.target.value = "";
  };
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 1024 * 1024) return fail("Ảnh cần là PNG, JPEG hoặc WebP và nhỏ hơn 1 MB.");
  const reader = new FileReader();
  reader.onload = () => {
    const value = String(reader.result || "");
    const hidden = document.querySelector("#profileEditForm input[name='avatarData']");
    if (hidden) hidden.value = value;
    const preview = document.querySelector(".profile-page-avatar");
    if (preview) preview.innerHTML = `<img src="${esc(value)}" alt="Ảnh đại diện">`;
    if (message) { message.textContent = "Ảnh đã sẵn sàng để lưu."; message.className = "profile-form-message"; message.hidden = false; applyTranslations(); }
  };
  reader.onerror = () => fail("Không thể đọc ảnh trên thiết bị này.");
  reader.readAsDataURL(file);
});

document.addEventListener("change", async event => {
  if (event.target.id === "scanInputMode") {
    const mode = event.target.value;
    document.getElementById("scanUrlFields").hidden = mode !== "url";
    document.getElementById("scanTextFields").hidden = mode !== "text";
    document.getElementById("scanImageFields").hidden = mode !== "image";
    const button = document.querySelector("#linkCheckForm button[type=submit]");
    if (button) button.textContent = mode === "url" ? "Kiểm tra đường link" : mode === "image" ? "Phân tích nội dung ảnh" : "Phân tích tin nhắn";
    return;
  }

  if (event.target.id === "scanImageInput") {
    const file = event.target.files?.[0];
    const preview = document.getElementById("scanImagePreview");
    if (!file) { if (preview) preview.hidden = true; return; }
    if (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024) {
      event.target.value = "";
      toast("Chọn ảnh hợp lệ có dung lượng tối đa 8 MB.", true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => { if (preview) { preview.src = reader.result; preview.hidden = false; } };
    reader.onerror = () => toast("Không thể mở ảnh trên thiết bị này.", true);
    reader.readAsDataURL(file);

    // Match the two supplied demo QR files locally; image bytes are not sent to the server.
    try {
      const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
      const fingerprint = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
      const safeHash = "B792CFF8D2F5514471264B5C799254C08601E5156EBD4B12BEA33640EBD425B0";
      const riskyHash = "31E2342A90A55FEA79FEF1F5EED53B0259029F7C1A167BCF6A03AC4BD6DA653D";
      const demoUrl = fingerprint === safeHash
        ? "https://example.com/mmd-demo-safe"
        : fingerprint === riskyHash
          ? "http://example.com/mmd-demo-risk?redirect=https%3A%2F%2Fexample.net%2Flogin"
          : "";
      if (demoUrl) {
        const extractedText = document.getElementById("scanImageTextInput");
        const form = document.getElementById("linkCheckForm");
        const result = document.getElementById("linkCheckResult");
        if (extractedText && form) {
          extractedText.value = demoUrl;
          if (result) { result.className = "link-result"; result.textContent = ""; }
          toast(fingerprint === safeHash ? "DEMO1: \u0110\u00e3 nh\u1eadn di\u1ec7n m\u1eabu an to\u00e0n." : "DEMO2: \u0110\u00e3 nh\u1eadn di\u1ec7n m\u1eabu c\u00f3 r\u1ee7i ro.");
          form.requestSubmit();
        }
      }
    } catch { /* Keep the normal local preview/OCR flow if fingerprinting is unavailable. */ }
    return;
  }

  if (event.target.id === "inventoryPeriodSelect") {
    const value = Number(event.target.value);
    if ([30, 60, 90].includes(value)) {
      state.seller.inventoryPeriod = value;
      render();
    }
    return;
  }

  if (event.target.id === "roleSelect") {
    const requestedRole = event.target.value;
    if (!["buyer", "seller"].includes(requestedRole)) {
      event.target.value = state.role;
      return;
    }
    if (requestedRole === state.role) return;
    if (authSession.authenticated && typeof window.switchWorkspaceRole === "function") {
      event.target.disabled = true;
      window.switchWorkspaceRole(requestedRole).then(() => {
        toast(requestedRole === "seller" ? "Đã chuyển sang giao diện người bán." : "Đã chuyển sang giao diện người mua.");
      }).catch(error => {
        event.target.value = state.role;
        toast(error.message || "Không thể chuyển giao diện. Vui lòng thử lại.", true);
      }).finally(() => {
        if (event.target.isConnected) event.target.disabled = false;
      });
      return;
    }
    state.role = requestedRole;
    state.page = "overview";
    render();
  }

  if (event.target.id === "shoppingImageInput") {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Vui lòng chọn một file hình ảnh.", true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const preview = document.getElementById("shoppingImagePreview");
      const name = document.getElementById("shoppingImageName");
      if (preview) { preview.src = reader.result; preview.hidden = false; }
      if (name) name.textContent = file.name + " · Đã chọn ảnh";
      toast("Đã tải ảnh xem trước. Nhận diện AI thật cần kết nối dịch vụ Vision.");
    };
    reader.onerror = () => toast("Không thể đọc file ảnh.", true);
    reader.readAsDataURL(file);
  }
});

document.addEventListener("input", event => {
  if (event.target.form && ["addProductForm", "editProductForm"].includes(event.target.form.id) && ["qtyImported", "qtySold"].includes(event.target.name)) {
    const form = event.target.form;
    const imported = Math.max(0, Number(form.elements.qtyImported?.value) || 0);
    const sold = Math.max(0, Number(form.elements.qtySold?.value) || 0);
    const preview = form.querySelector("#inventoryStockPreview");
    if (preview) preview.textContent = `${Math.max(0, imported - sold).toLocaleString("vi-VN")} sản phẩm${sold > imported ? " · Số đã bán đang vượt số đã nhập" : ""}`;
  }
  if (event.target.id === "inventorySearch") updateInventorySearch(event.target.value);
  if (event.target.id === "shopSearchInput") {
    state.shopQuery = event.target.value;
    updateShopGrid();
    saveState();
  }
});

document.addEventListener("change", event => {
  if (event.target.id === "shopSortSelect") {
    state.shopSort = event.target.value;
    render();
  }
});

document.addEventListener("submit", event => {
  if (event.target.id === "shopLinkProductForm") {
    event.preventDefault();
    const form = event.target;
    const message = document.getElementById("shopLinkProductMessage");
    const url = String(document.getElementById("shopProductUrlInput")?.value || "").trim();
    const manualFields = document.getElementById("shopManualProductFields");
    const submit = form.querySelector('button[type="submit"]');
    if (!url || !window.lookupMarketplaceProduct) {
      if (message) message.textContent = "Không kết nối được chức năng tra cứu link. Hãy tải lại trang và thử lại.";
      return;
    }
    if (manualFields && !manualFields.hidden) {
      const name = String(document.getElementById("shopProductNameInput")?.value || "").trim();
      const price = Number(document.getElementById("shopProductPriceInput")?.value);
      const category = String(document.getElementById("shopProductCategoryInput")?.value || "Khác").trim();
      const store = String(document.getElementById("shopProductStoreInput")?.value || "Cửa hàng trên sàn").trim();
      const imageUrl = String(document.getElementById("shopProductImageInput")?.value || "").trim();
      if (!name || !Number.isFinite(price) || price <= 0 || (imageUrl && !safeHttpsUrl(imageUrl))) {
        if (message) message.textContent = "Nhập tên, giá lớn hơn 0 và chỉ dùng link ảnh HTTPS.";
        return;
      }
      const platformResult = form.dataset.platform;
      if (!platformResult) { if (message) message.textContent = "Hãy tra cứu và xác thực link sàn trước khi lưu."; return; }
      const product = normalizeMarketplaceProduct({
        id: `user-${Date.now()}`, platform: platformResult, name, category, shop: store, price,
        imageUrl, productUrl: url, badge: "Link do người dùng thêm", updatedAt: new Date().toISOString()
      });
      if (!product) { if (message) message.textContent = "Thông tin không hợp lệ hoặc link không thuộc đúng sàn."; return; }
      state.customMarketplaceProducts = [...customMarketplaceCatalog().filter(item => item.productUrl !== product.productUrl), product];
      state.shopPlatform = product.platform;
      saveState();
      render();
      toast("Đã lưu sản phẩm tham khảo vào Shop.");
      return;
    }
    if (submit) submit.disabled = true;
    if (message) message.textContent = "Đang xác minh domain và thử tra cứu sản phẩm…";
    window.lookupMarketplaceProduct(url, "Khác").then(result => {
      if (result.resolved && result.product) {
        const product = normalizeMarketplaceProduct(result.product);
        if (!product) throw new Error("Dữ liệu từ sàn chưa đủ thông tin hoặc link ảnh không an toàn.");
        state.customMarketplaceProducts = [...customMarketplaceCatalog().filter(item => item.productUrl !== product.productUrl), product];
        state.shopPlatform = product.platform;
        saveState();
        render();
        toast("Đã tra cứu và thêm sản phẩm vào Shop.");
        return;
      }
      form.dataset.platform = result.platform || "";
      if (manualFields) manualFields.hidden = false;
      if (message) message.textContent = `${result.message || "Chưa lấy được chi tiết sản phẩm."} Nhập tên và giá tham khảo rồi lưu link.`;
      if (submit) { submit.disabled = false; submit.textContent = "Lưu sản phẩm tham khảo"; }
      document.getElementById("shopProductNameInput")?.focus();
    }).catch(error => {
      if (message) message.textContent = error.message || "Không tra cứu được link sản phẩm.";
      if (submit) submit.disabled = false;
    });
    return;
  }

  if (event.target.id === "paymentMethodForm") {
    event.preventDefault();
    const data = new FormData(event.target);
    const provider = String(data.get("provider") || "");
    const label = String(data.get("label") || "").trim();
    const lastFour = String(data.get("lastFour") || "").trim();
    if (!["momo", "zalopay", "bank"].includes(provider) || !label || !/^\d{4}$/.test(lastFour)) {
      toast("Vui lòng nhập tên gợi nhớ và đúng 4 chữ số cuối cho liên kết demo.", true);
      return;
    }
    state.paymentMethods = Array.isArray(state.paymentMethods) ? state.paymentMethods : [];
    state.paymentMethods.unshift({
      id: globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `demo-${Date.now()}`,
      provider,
      label,
      lastFour
    });
    render();
    toast("Đã thêm phương thức thanh toán mô phỏng.");
    return;
  }

  if (event.target.id === "pfSpendPasswordForm") {
    event.preventDefault();
    const value = document.getElementById("pfSpendPassword").value;
    if (!value.trim()) { toast("Vui lòng nhập mật khẩu demo.", true); return; }
    completePendingBuyerSpend();
    return;
  }

  if (event.target.id === "shoppingChatForm") {
    event.preventDefault();
    const input = document.getElementById("shoppingChatInput");
    sendShoppingMessage(input.value);
    return;
  }

  if (event.target.id === "linkCheckForm") {
    event.preventDefault();
    const input = document.getElementById("productLinkInput");
    const result = analyzeLink(input.value);
    renderLinkResult(result);
    if (result.hostname) {
      state.linkHistory.unshift({ host: result.hostname, level: result.level, title: result.title });
      state.linkHistory = state.linkHistory.slice(0, 10);
      saveState();
    }
    return;
  }

  if (event.target.id === "buyerBudgetForm") {
    event.preventDefault();
    const value = Number(document.getElementById("buyerBudgetInput").value);
    if (!Number.isFinite(value) || value < 100000) { toast("Ngân sách phải từ 100.000₫ trở lên.", true); return; }
    state.buyer.monthlyBudget = value;
    render();
    toast("Đã cập nhật ngân sách tháng.");
    return;
  }

  if (event.target.id === "buyerSpendForm") {
    event.preventDefault();
    const name = document.getElementById("buyerSpendName").value.trim();
    const amount = Number(document.getElementById("buyerSpendAmount").value);
    if (!name || !Number.isFinite(amount) || amount < 1000 || amount > 100000000) { toast("Vui lòng nhập nội dung và số tiền hợp lệ.", true); return; }
    const previousDays = state.buyer.weeklyDailySpend.slice(0, 6);
    const avg = previousDays.reduce((sum, n) => sum + n, 0) / Math.max(1, previousDays.length);
    const variance = previousDays.reduce((sum, n) => sum + Math.pow(n - avg, 2), 0) / Math.max(1, previousDays.length);
    const std = Math.sqrt(variance);
    const threshold = Math.max(avg * 1.65, avg + std * 2, avg + 100000);
    const projectedToday = state.buyer.weeklyDailySpend[6] + amount;
    if (projectedToday > threshold) {
      state.pendingBuyerSpend = { name, amount, threshold };
      showSpendConfirmation();
    } else {
      recordBuyerSpend(name, amount);
      toast("Khoản chi nằm trong mức thông thường và đã được ghi nhận trong demo.");
    }
    return;
  }

  if (event.target.id === "restockProductForm") {
    event.preventDefault();
    const id = Number(event.target.dataset.productId);
    const product = state.seller.products.find(item => item.id === id);
    const quantity = Math.floor(Number(new FormData(event.target).get("quantity")));
    if (!product || !Number.isFinite(quantity) || quantity < 1 || quantity > 1000000) {
      toast("Vui lòng nhập số lượng hợp lệ.", true);
      return;
    }
    product.qtyImported += quantity;
    product.stock = Math.max(0, product.qtyImported - product.qtySold);
    product.lastRestockedAt = inventoryDateDaysAgo(0);
    closeModal();
    render();
    toast(`Đã ghi nhận nhập thêm ${quantity} sản phẩm ${product.name}.`);
    return;
  }

  if (event.target.id === "addProductForm" || event.target.id === "editProductForm") {
    event.preventDefault();
    const form = event.target;
    const data = new FormData(form);
    const qtyImported = Math.floor(Number(data.get("qtyImported")));
    const qtySold = Math.floor(Number(data.get("qtySold")));
    const salesByPeriod = {
      30: Math.floor(Number(data.get("sold30"))),
      60: Math.floor(Number(data.get("sold60"))),
      90: Math.floor(Number(data.get("sold90")))
    };
    const product = {
      name: String(data.get("name") || "").trim(),
      category: String(data.get("category") || "").trim(),
      costPrice: Number(data.get("costPrice")),
      salePrice: Number(data.get("salePrice")),
      qtyImported,
      qtySold,
      stock: qtyImported - qtySold,
      salesByPeriod,
      lastRestockedAt: String(data.get("lastRestockedAt") || ""),
      lowStockThreshold: Math.floor(Number(data.get("lowStockThreshold") || 0)),
      sku: String(data.get("sku") || "").trim() || `SKU-${Date.now().toString().slice(-6)}`,
      note: String(data.get("note") || "").trim()
    };
    const numericValues = [product.costPrice, product.salePrice, qtyImported, qtySold, ...Object.values(salesByPeriod), product.lowStockThreshold];
    const validCounts = [qtyImported, qtySold, ...Object.values(salesByPeriod), product.lowStockThreshold].every(value => Number.isInteger(value) && value >= 0);
    const validPeriodOrder = salesByPeriod[30] <= salesByPeriod[60] && salesByPeriod[60] <= salesByPeriod[90] && salesByPeriod[90] <= qtySold;
    if (!product.name || !product.category || !numericValues.every(Number.isFinite) || product.costPrice < 0 || product.salePrice <= 0 || !validCounts || qtySold > qtyImported || !validPeriodOrder || !product.lastRestockedAt) {
      toast("Vui lòng kiểm tra số nhập, số đã bán và số bán theo kỳ. Cần đảm bảo: 30 ngày ≤ 60 ngày ≤ 90 ngày ≤ tổng đã bán ≤ tổng đã nhập.", true);
      return;
    }
    if (form.id === "editProductForm") {
      const id = Number(form.dataset.productId);
      const index = state.seller.products.findIndex(p => p.id === id);
      if (index >= 0) {
        const previous = state.seller.products[index];
        state.seller.products[index] = {
          ...previous,
          ...product,
          lastSoldAt: qtySold > previous.qtySold ? inventoryDateDaysAgo(0) : previous.lastSoldAt
        };
      }
      toast("Đã cập nhật số nhập, số bán và tồn kho.");
    } else {
      state.seller.products.unshift({
        id: Date.now(),
        ...product,
        lastSoldAt: qtySold > 0 ? inventoryDateDaysAgo(0) : null
      });
      toast("Đã thêm mặt hàng và khởi tạo dữ liệu tồn kho.");
    }
    state.showProductForm = false;
    state.editingProductId = null;
    render();
    return;
  }

  if (event.target.id === "sellerFinanceForm") {
    event.preventDefault();
    const data = new FormData(event.target);
    const values = [Number(data.get("revenue")), Number(data.get("goodsCost")), Number(data.get("operating"))];
    if (!values.every(v => Number.isFinite(v) && v >= 0)) { toast("Các khoản tài chính phải là số không âm.", true); return; }
    [state.seller.monthlyRevenue, state.seller.costOfGoods, state.seller.operatingCosts] = values;
    render();
    toast("Đã cập nhật số liệu tài chính cửa hàng.");
  }
});

function setCustomModal(content) {
  const backdrop = document.getElementById("modalBackdrop");
  const modal = backdrop.querySelector(".modal");
  modal.innerHTML = content;
  backdrop.classList.add("open");
  backdrop.setAttribute("aria-hidden", "false");
}

function showSpendConfirmation() {
  const item = state.pendingBuyerSpend;
  if (!item) return;
  setCustomModal(`
    <button class="modal-close" id="modalClose" type="button" aria-label="Đóng">×</button>
    <div class="modal-icon">!</div>
    <div class="eyebrow">CẢNH BÁO CHI TIÊU BẤT THƯỜNG</div>
    <h2>Đây có phải giao dịch của bạn?</h2>
    <p>Khoản chi này cao hơn mức chi tiêu thông thường của bạn. Hãy kiểm tra trước khi ghi nhận.</p>
    <div class="modal-summary">Nội dung: ${esc(item.name)}<br>Số tiền: ${money(item.amount)}<br>Ngưỡng tham chiếu: ${money(item.threshold)}</div>
    <div class="modal-actions">
      <button class="button button-quiet" id="pfSpendNotMe" type="button">Không phải tôi</button>
      <button class="button button-primary" id="pfSpendYes" type="button">Đúng, là tôi</button>
    </div>
  `);
}

function showSpendAuthChoice() {
  setCustomModal(`
    <button class="modal-close" id="modalClose" type="button" aria-label="Đóng">×</button>
    <div class="modal-icon">◆</div>
    <div class="eyebrow">XÁC MINH NGƯỜI DÙNG</div>
    <h2>Chọn phương thức xác thực</h2>
    <p>Chọn một phương thức để hoàn tất bước xác minh giao dịch trong bản demo.</p>
    <button class="auth-choice" id="pfAuthPassword" type="button"><span>▣</span><span><b>Mật khẩu</b><small>Nhập mật khẩu tài khoản</small></span></button>
    <button class="auth-choice" id="pfAuthFace" type="button"><span>◎</span><span><b>Xác thực khuôn mặt</b><small>Mô phỏng luồng sinh trắc học</small></span></button>
    <p class="muted-note">Các lựa chọn hiện chỉ mô phỏng giao diện, chưa xác thực danh tính thật.</p>
  `);
}

function showSpendPassword() {
  setCustomModal(`
    <button class="modal-close" id="modalClose" type="button" aria-label="Đóng">×</button>
    <div class="modal-icon">▣</div>
    <div class="eyebrow">XÁC THỰC MẬT KHẨU · DEMO</div>
    <h2>Nhập mật khẩu</h2>
    <p>Nhập một giá trị bất kỳ để mô phỏng bước xác minh. Không sử dụng mật khẩu thật của bạn trong bản demo.</p>
    <form id="pfSpendPasswordForm">
      <input class="modal-input" id="pfSpendPassword" type="password" placeholder="Mật khẩu demo" autocomplete="off" required>
      <button class="button button-primary full-button" type="submit">Xác minh</button>
    </form>
    <p class="muted-note">Bản này không gửi hoặc kiểm tra mật khẩu với máy chủ.</p>
  `);
}

function showSpendFaceDemo() {
  setCustomModal(`
    <button class="modal-close" id="modalClose" type="button" aria-label="Đóng">×</button>
    <div class="modal-icon">◎</div>
    <div class="eyebrow">XÁC THỰC SINH TRẮC HỌC · DEMO</div>
    <h2>Xác thực khuôn mặt</h2>
    <p>Đây là màn hình mô phỏng. Trang web chưa mở camera và chưa nhận diện khuôn mặt.</p>
    <div class="face-demo">◎</div>
    <button class="button button-primary full-button" id="pfFaceDemoConfirm" type="button">Hoàn tất mô phỏng</button>
  `);
}

function completePendingBuyerSpend() {
  const item = state.pendingBuyerSpend;
  if (!item) return;
  state.pendingBuyerSpend = null;
  closeModal();
  recordBuyerSpend(item.name, item.amount);
}

function recordBuyerSpend(name, amount) {
  state.buyer.monthlySpend += amount;
  state.buyer.balance = Math.max(0, state.buyer.balance - amount);
  state.buyer.weeklyDailySpend[6] += amount;
  state.buyer.transactions.unshift({
    id: Date.now(), name, category: "Chi tiêu", amount, date: "Vừa ghi nhận · Demo"
  });
  render();
  toast("Đã ghi nhận giao dịch trong dữ liệu demo.");
}

// Header and utility actions
document.getElementById("mobileMenu").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("mobile-open");
});
const siteChatLauncher = document.getElementById("siteChatLauncher");
const siteChatPanel = document.getElementById("siteChatPanel");
function setSiteChatOpen(open) {
  if (!siteChatLauncher || !siteChatPanel) return;
  siteChatPanel.hidden = !open;
  siteChatLauncher.setAttribute("aria-expanded", String(open));
  if (open) document.getElementById("siteChatInput")?.focus();
}
siteChatLauncher?.addEventListener("click", () => setSiteChatOpen(siteChatPanel.hidden));
document.getElementById("siteChatClose")?.addEventListener("click", () => {
  setSiteChatOpen(false);
  siteChatLauncher?.focus();
});
document.addEventListener("click", event => {
  const prompt = event.target.closest("[data-support-prompt]");
  if (!prompt) return;
  const input = document.getElementById("siteChatInput");
  const form = document.getElementById("siteChatForm");
  if (!input || !form) return;
  input.value = prompt.dataset.supportPrompt || "";
  form.requestSubmit();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && siteChatPanel && !siteChatPanel.hidden) {
    setSiteChatOpen(false);
    siteChatLauncher?.focus();
  }
});
document.getElementById("cartShortcutButton").addEventListener("click", () => {
  if (state.role === "buyer") go("orders");
});
const notificationButton = document.getElementById("notificationButton");
const notificationPanel = document.getElementById("notificationPanel");
const globalSearchForm = document.getElementById("globalSearchForm");
globalSearchForm?.addEventListener("submit", event => {
  event.preventDefault();
  const query = document.getElementById("globalSearchInput").value.trim();
  if (!query) return;
  if (state.role === "buyer") {
    state.shopQuery = query;
    go("shop");
    return;
  }
  go("inventory");
  const inventorySearch = document.getElementById("inventorySearch");
  if (inventorySearch) {
    inventorySearch.value = query;
    updateInventorySearch(query);
  }
});
document.addEventListener("keydown", event => {
  if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
  event.preventDefault();
  document.getElementById("globalSearchInput")?.focus();
});
notificationButton.addEventListener("click", () => {
  const isOpening = notificationPanel.hidden;
  notificationPanel.hidden = !isOpening;
  notificationButton.setAttribute("aria-expanded", String(isOpening));
  if (isOpening) renderNotificationList();
});
document.addEventListener("click", event => {
  if (event.target.closest(".notification-control")) return;
  notificationPanel.hidden = true;
  notificationButton.setAttribute("aria-expanded", "false");
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || notificationPanel.hidden) return;
  notificationPanel.hidden = true;
  notificationButton.setAttribute("aria-expanded", "false");
  notificationButton.focus();
});
document.getElementById("sidebarProfileOpenButton").addEventListener("click", () => go("profile"));
document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("modalCancel").addEventListener("click", closeModal);
document.getElementById("modalBackdrop").addEventListener("click", event => { if (event.target.id === "modalBackdrop") closeModal(); });

/* ==========================================================
   LOCAL DEMO ACCOUNT SECURITY
   - Passwords are PBKDF2 hashes, never stored as plain text.
   - Authentication session exists only in JavaScript memory.
   - Reload / reopen / logout requires signing in again.
   - This is a browser-only prototype, not production auth.
========================================================== */

const AUTH_ACCOUNTS_KEY = "privacyFirstAI_accounts_v1";
const AUTH_MIGRATION_KEY = "privacyFirstAI_legacy_migrated_v1";
const AUTH_PBKDF2_ITERATIONS = 180000;

function getAccounts() {
  try {
    const accounts = JSON.parse(localStorage.getItem(AUTH_ACCOUNTS_KEY) || "[]");
    return Array.isArray(accounts) ? accounts : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function bytesToBase64(bytes) {
  let binary = "";
  bytes.forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function base64ToBytes(value) {
  return Uint8Array.from(atob(value), char => char.charCodeAt(0));
}

async function derivePasswordHash(password, saltBytes) {
  if (!window.crypto?.subtle) {
    throw new Error("Trình duyệt chưa hỗ trợ mã hóa an toàn. Hãy mở website bằng Live Server (localhost) hoặc HTTPS.");
  }
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt: saltBytes,
    iterations: AUTH_PBKDF2_ITERATIONS,
    hash: "SHA-256"
  }, material, 256);
  return bytesToBase64(new Uint8Array(bits));
}

function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index++) difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return difference === 0;
}

function authStateKey(email) {
  return `${STORAGE_KEY}::account::${encodeURIComponent(email.toLowerCase())}`;
}

function activateAccount(account) {
  const userKey = authStateKey(account.email);

  // One-time migration: preserve the existing demo workspace for the first account.
  if (!localStorage.getItem(userKey) && localStorage.getItem(AUTH_MIGRATION_KEY) !== "done") {
    const legacyState = localStorage.getItem(STORAGE_KEY);
    if (legacyState) localStorage.setItem(userKey, legacyState);
    localStorage.setItem(AUTH_MIGRATION_KEY, "done");
  }

  activeStateKey = userKey;
  state = loadState(activeStateKey);
  state.role = account.role;
  state.page = "overview";
  state.showProductForm = false;
  state.editingProductId = null;

  authSession.account = {
    email: account.email,
    fullName: account.fullName,
    role: account.role
  };
  authSession.authenticated = true;

  const appShell = document.querySelector(".app-shell");
  document.getElementById("publicLanding").hidden = true;
  if (appShell) {
    appShell.hidden = false;
    appShell.inert = false;
  }
  document.getElementById("authGate").hidden = true;
  document.getElementById("authGate").setAttribute("aria-hidden", "true");
  document.getElementById("accountDropdown").hidden = true;
  render();
  toast("Xin chào bạn! Bạn đã đăng nhập thành công.");
}

function setAuthMessage(message, isError = true) {
  const node = document.getElementById("authFormMessage");
  if (!node) return;
  node.textContent = message;
  node.className = `auth-form-message ${isError ? "error" : "success"}`;
  node.hidden = false;
}

function renderAuthGate(mode = "login", message = "") {
  authSession.mode = mode;
  const gate = document.getElementById("authGate");
  const appShell = document.querySelector(".app-shell");
  const loginTab = document.getElementById("authLoginTab");
  const registerTab = document.getElementById("authRegisterTab");
  const host = document.getElementById("authFormHost");

  document.getElementById("publicLanding").hidden = true;
  gate.hidden = false;
  gate.setAttribute("aria-hidden", "false");
  if (appShell) {
    appShell.hidden = true;
    appShell.inert = true;
  }
  document.getElementById("accountDropdown").hidden = true;
  document.getElementById("accountMenuButton").setAttribute("aria-expanded", "false");
  loginTab.classList.toggle("active", mode === "login");
  registerTab.classList.toggle("active", mode === "register");

  if (mode === "register") {
    host.innerHTML = `
      <form id="authRegisterForm" class="auth-form">
        <label>Họ và tên<input name="fullName" type="text" autocomplete="name" placeholder="Nhập họ và tên" maxlength="80" required></label>
        <label>Email<input name="email" type="email" autocomplete="email" placeholder="name@example.com" maxlength="160" required></label>
        <label>Loại tài khoản<select name="role" required><option value="buyer">Người mua</option><option value="seller">Người bán</option></select></label>
        <label>Mật khẩu<input name="password" type="password" autocomplete="new-password" placeholder="Tối thiểu 8 ký tự" minlength="8" required></label>
        <label>Nhập lại mật khẩu<input name="confirmPassword" type="password" autocomplete="new-password" placeholder="Nhập lại mật khẩu" minlength="8" required></label>
        <div class="auth-form-message ${message ? "success" : ""}" id="authFormMessage" ${message ? "" : "hidden"}>${esc(message)}</div>
        <button class="button button-primary auth-submit" type="submit">Tạo tài khoản và tiếp tục</button>
      </form>
      <p class="auth-switch-hint">Đã có tài khoản? <button type="button" data-auth-mode="login">Đăng nhập</button></p>
    `;
  } else {
    host.innerHTML = `
      <form id="authLoginForm" class="auth-form">
        <label>Email<input name="email" type="email" autocomplete="username" placeholder="Nhập email đã đăng ký" maxlength="160" required></label>
        <label>Mật khẩu<input name="password" type="password" autocomplete="current-password" placeholder="Nhập mật khẩu" required></label>
        <div class="auth-form-message ${message ? "success" : ""}" id="authFormMessage" ${message ? "" : "hidden"}>${esc(message)}</div>
        <button class="button button-primary auth-submit" type="submit">Đăng nhập</button>
      </form>
      <p class="auth-switch-hint">Chưa có tài khoản? <button type="button" data-auth-mode="register">Tạo tài khoản mới</button></p>
    `;
  }
  applyTranslations();
}

function initializeAuthentication() {
  const appShell = document.querySelector(".app-shell");
  if (appShell) {
    appShell.hidden = true;
    appShell.inert = true;
  }
  document.getElementById("authGate").hidden = true;
  document.getElementById("authGate").setAttribute("aria-hidden", "true");
  document.getElementById("publicLanding").hidden = false;
}

function closeAccountMenu() {
  const menu = document.getElementById("accountDropdown");
  const triggers = [document.getElementById("accountMenuMoreButton"), document.getElementById("sidebarMoreButton")];
  if (menu) menu.hidden = true;
  triggers.forEach(trigger => trigger?.setAttribute("aria-expanded", "false"));
}

function toggleAccountMenu(trigger) {
  const menu = document.getElementById("accountDropdown");
  const willOpen = menu.hidden;
  menu.hidden = !willOpen;
  [document.getElementById("accountMenuMoreButton"), document.getElementById("sidebarMoreButton")]
    .forEach(button => button?.setAttribute("aria-expanded", String(willOpen)));
  if (willOpen && trigger?.dataset.keyboard === "true") menu.querySelector("button")?.focus();
}

function logoutAndRequireLogin(message = "Bạn đã đăng xuất. Hãy đăng nhập lại để tiếp tục.") {
  closeAccountMenu();
  authSession.authenticated = false;
  authSession.account = null;
  activeStateKey = STORAGE_KEY;
  state = loadState();
  const appShell = document.querySelector(".app-shell");
  if (appShell) appShell.inert = true;
  if (appShell) appShell.hidden = true;
  renderAuthGate("login", message);
}

// The account avatar opens the profile; the adjacent ellipsis opens account actions.
document.getElementById("accountMenuButton").addEventListener("click", () => go("profile"));
[document.getElementById("accountMenuMoreButton"), document.getElementById("sidebarMoreButton")].forEach(trigger => {
  trigger.addEventListener("click", event => {
    event.stopPropagation();
    event.currentTarget.dataset.keyboard = String(event.detail === 0);
    toggleAccountMenu(event.currentTarget);
  });
});

document.addEventListener("click", event => {
  if (!event.target.closest("#accountDropdown") && !event.target.closest("#accountMenuMoreButton") && !event.target.closest("#sidebarMoreButton")) closeAccountMenu();

  if (event.target.closest("[data-return-landing]")) {
    const appShell = document.querySelector(".app-shell");
    const gate = document.getElementById("authGate");
    document.getElementById("publicLanding").hidden = false;
    gate.hidden = true;
    gate.setAttribute("aria-hidden", "true");
    if (appShell) {
      appShell.hidden = true;
      appShell.inert = true;
    }
    return;
  }

  const authModeButton = event.target.closest("[data-auth-mode]");
  if (authModeButton) {
    renderAuthGate(authModeButton.dataset.authMode);
    return;
  }

  if (event.target.closest("#menuLoginButton")) {
    logoutAndRequireLogin("Nhập email và mật khẩu để đăng nhập tài khoản khác.");
    return;
  }

  if (event.target.closest("#menuProfileButton")) {
    closeAccountMenu();
    go("profile");
    return;
  }

  if (event.target.closest("#menuSettingsButton")) {
    closeAccountMenu();
    go("settings");
    return;
  }

  if (event.target.closest("#menuAccountSettingsButton")) {
    closeAccountMenu();
    go("account");
    return;
  }

  if (event.target.closest("#menuRegisterButton")) {
    authSession.authenticated = false;
    authSession.account = null;
    const appShell = document.querySelector(".app-shell");
    if (appShell) {
      appShell.hidden = true;
      appShell.inert = true;
    }
    renderAuthGate("register", "Tạo tài khoản mới. Sau khi đăng ký, bạn sẽ chuyển sang tài khoản vừa tạo.");
    return;
  }

  if (event.target.closest("#menuLogoutButton")) {
    logoutAndRequireLogin();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !document.getElementById("accountDropdown").hidden) {
    closeAccountMenu();
    document.getElementById("accountMenuMoreButton").focus();
  }
});

// Registration and login forms.
document.addEventListener("submit", async event => {
  if (event.target.id === "authRegisterForm") {
    event.preventDefault();
    const data = new FormData(event.target);
    const fullName = String(data.get("fullName") || "").trim();
    const email = String(data.get("email") || "").trim().toLowerCase();
    const role = String(data.get("role") || "buyer");
    const password = String(data.get("password") || "");
    const confirmPassword = String(data.get("confirmPassword") || "");

    if (fullName.length < 2) return setAuthMessage("Vui lòng nhập họ tên hợp lệ.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setAuthMessage("Email chưa đúng định dạng.");
    if (!['buyer', 'seller'].includes(role)) return setAuthMessage("Vui lòng chọn loại tài khoản hợp lệ.");
    if (password.length < 8) return setAuthMessage("Mật khẩu cần có ít nhất 8 ký tự.");
    if (password !== confirmPassword) return setAuthMessage("Hai lần nhập mật khẩu không khớp.");

    const accounts = getAccounts();
    if (accounts.some(account => account.email.toLowerCase() === email)) {
      return setAuthMessage("Email này đã được đăng ký trên trình duyệt hiện tại. Hãy đăng nhập.");
    }

    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const passwordHash = await derivePasswordHash(password, salt);
      const account = {
        id: (window.crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
        fullName,
        email,
        role,
        salt: bytesToBase64(salt),
        passwordHash,
        createdAt: new Date().toISOString()
      };
      accounts.push(account);
      saveAccounts(accounts);
      activateAccount(account);
    } catch (error) {
      setAuthMessage(error.message || "Không thể tạo tài khoản. Hãy thử lại.");
    }
    return;
  }

  if (event.target.id === "authLoginForm") {
    event.preventDefault();
    const data = new FormData(event.target);
    const email = String(data.get("email") || "").trim().toLowerCase();
    const password = String(data.get("password") || "");
    const account = getAccounts().find(item => item.email.toLowerCase() === email);

    if (!account) return setAuthMessage("Không tìm thấy tài khoản này trên trình duyệt. Kiểm tra email hoặc tạo tài khoản mới.");
    if (!password) return setAuthMessage("Vui lòng nhập mật khẩu.");

    try {
      const computedHash = await derivePasswordHash(password, base64ToBytes(account.salt));
      if (!constantTimeEqual(computedHash, account.passwordHash)) {
        return setAuthMessage("Mật khẩu không chính xác. Vui lòng thử lại.");
      }
      activateAccount(account);
    } catch (error) {
      setAuthMessage(error.message || "Không thể xác minh tài khoản. Hãy thử lại.");
    }
  }
});

// A browser refresh or a newly opened tab starts without an authenticated session.
// If the browser restores this page from its back-forward cache, lock it again.
window.addEventListener("pagehide", () => {
  if (authSession.authenticated) {
    authSession.authenticated = false;
    authSession.account = null;
    const gate = document.getElementById("authGate");
    if (gate) {
      gate.hidden = false;
      gate.setAttribute("aria-hidden", "false");
      renderAuthGate("login", "Phiên làm việc đã kết thúc. Vui lòng đăng nhập lại.");
    }
    const appShell = document.querySelector(".app-shell");
    if (appShell) {
      appShell.hidden = true;
      appShell.inert = true;
    }
  }
});

window.addEventListener("pageshow", event => {
  if (event.persisted) logoutAndRequireLogin("Vui lòng đăng nhập lại để tiếp tục.");
});


// Application preferences: language, interface scale and theme.
document.addEventListener("change", event => {
  if (event.target.id === "appLanguageSelect") {
    state.preferences.language = event.target.value === "en" ? "en" : "vi";
    localStorage.setItem(APP_PREFERENCES_KEY, JSON.stringify(state.preferences));
    render();
    toast(state.preferences.language === "en" ? "Language updated." : "Đã cập nhật ngôn ngữ ứng dụng.");
    return;
  }
});

document.addEventListener("input", event => {
  if (event.target.id === "uiScaleRange") {
    const scale = Number(event.target.value);
    state.preferences.interfaceScale = scale;
    applyAppPreferences();
    const label = document.getElementById("uiScaleValue");
    if (label) label.textContent = `${scale}%`;
    document.querySelectorAll("[data-scale-preset]").forEach(button => {
      button.classList.toggle("selected", Number(button.dataset.scalePreset) === scale);
    });
    localStorage.setItem(APP_PREFERENCES_KEY, JSON.stringify(state.preferences));
    saveState();
  }
});

document.addEventListener("click", event => {
  const scaleButton = event.target.closest("[data-scale-preset]");
  if (scaleButton) {
    state.preferences.interfaceScale = Number(scaleButton.dataset.scalePreset);
    localStorage.setItem(APP_PREFERENCES_KEY, JSON.stringify(state.preferences));
    render();
    return;
  }
  const themeButton = event.target.closest("[data-theme-choice]");
  if (themeButton) {
    state.preferences.theme = ["dark", "auto"].includes(themeButton.dataset.themeChoice) ? themeButton.dataset.themeChoice : "light";
    localStorage.setItem(APP_PREFERENCES_KEY, JSON.stringify(state.preferences));
    render();
    toast(state.preferences.theme === "dark" ? "Đã bật giao diện tối." : state.preferences.theme === "auto" ? "Giao diện sẽ theo thiết lập của hệ thống." : "Đã bật giao diện sáng.");
  }
});

document.addEventListener("submit", async event => {
  if (event.target.id === "changePasswordForm") {
    event.preventDefault();
    await handlePasswordChange(event.target);
  }
});

// The public landing page is open; authentication is required to enter the workspace.
render();
initializeAuthentication();


// Seller market-insights assistant (sample-data prototype).
function sendSellerInsightMessage(text) {
  const query = String(text || "").trim();
  if (!query) return;
  if (!Array.isArray(state.seller.insightMessages)) state.seller.insightMessages = [];
  state.seller.insightMessages.push({ from: "user", text: query });
  const q = query.toLocaleLowerCase("vi");
  const data = state.seller.marketInsights || defaultState.seller.marketInsights;
  const categories = data.categories || [];
  const brands = data.brands || [];
  const recs = data.recommendations || [];
  let answer = "Mình có thể phân tích theo nhóm hàng, thương hiệu và danh mục sản phẩm. Hãy hỏi cụ thể về nhu cầu, thương hiệu hoặc quyết định nhập hàng. Lưu ý: câu trả lời hiện dựa trên dữ liệu minh họa, chưa phải số liệu bán hàng thực tế.";

  if (/nhóm hàng|lĩnh vực|danh mục|category|nhu cầu cao|đang tăng/.test(q)) {
    const top = [...categories].sort((a, b) => b.share - a.share).slice(0, 3);
    answer = "Trong bộ dữ liệu minh họa, các nhóm có tỷ trọng đơn cao là: " + top.map((x, i) => `${i + 1}) ${x.name} (${x.share}%, biến động ${x.change >= 0 ? "+" : ""}${x.change}%)`).join("; ") + ". Nên đối chiếu xu hướng này với doanh số, biên lợi nhuận và tồn kho của chính cửa hàng trước khi nhập thêm.";
  } else if (/thương hiệu|hãng|brand/.test(q)) {
    const top = [...brands].sort((a, b) => b.orders - a.orders).slice(0, 3);
    answer = "Các thương hiệu có số đơn mẫu nổi bật gồm: " + top.map((x, i) => `${i + 1}) ${x.name} (${x.orders} đơn mẫu, ${x.change >= 0 ? "+" : ""}${x.change}%)`).join("; ") + ". Đây không phải bảng xếp hạng thị trường thật và không bảo đảm doanh số tương lai. Hãy kiểm tra nguồn cung, chính sách bảo hành và mức giá nhập.";
  } else if (/ngừng bán|dừng bán|nên bán tiếp|cân nhắc|thanh lý|tồn kho/.test(q)) {
    const review = recs.filter(x => x.type === "review");
    answer = review.length
      ? "Nhóm nên rà soát trước khi tiếp tục nhập là: " + review.map(x => `${x.title} (${x.category})`).join(", ") + ". Trước khi ngừng bán, hãy xem thêm số ngày tồn kho, tỷ lệ hoàn/đổi, biên lợi nhuận và phản hồi khách hàng; không nên quyết định chỉ dựa vào một kỳ dữ liệu mẫu."
      : "Chưa có đủ dữ liệu để đề xuất mặt hàng cần dừng bán. Hãy đánh giá tốc độ bán, tồn kho, lợi nhuận và tỷ lệ hoàn hàng trong nhiều chu kỳ.";
  } else if (/nhập hàng|nhập thêm|vốn hạn chế|nhập thử|phát triển/.test(q)) {
    answer = "Gợi ý thận trọng: (1) ưu tiên nhóm có tín hiệu nhu cầu tăng và phù hợp tệp khách hiện tại; (2) thử nhập lô nhỏ thay vì dồn vốn; (3) đặt ngưỡng đánh giá sau 2–4 tuần dựa trên tốc độ bán và biên lợi nhuận; (4) chỉ tăng lượng nhập khi dữ liệu của cửa hàng xác nhận nhu cầu. Các nhóm tham khảo trong dữ liệu demo: " + recs.map(x => `${x.title} – ${x.action}`).join("; ") + ".";
  } else if (/lợi nhuận|biên lợi nhuận|giá vốn/.test(q)) {
    answer = "Để quyết định nên phát triển sản phẩm nào, hãy kết hợp nhu cầu với lợi nhuận trên từng sản phẩm: giá bán trừ giá vốn, phí sàn, vận chuyển, quảng cáo và chi phí hoàn/đổi. Dữ liệu demo hiện chưa có đủ các khoản phí thực tế, nên chưa thể kết luận sản phẩm nào sinh lời tốt nhất.";
  }

  state.seller.insightMessages.push({ from: "ai", text: answer });
  saveState();
  render();
  const messages = document.getElementById("sellerInsightMessages");
  if (messages) messages.scrollTop = messages.scrollHeight;
}

document.addEventListener("click", event => {
  if (event.target.closest("#clearSellerInsightHistoryButton")) {
    if (!window.confirm("X\u00f3a to\u00e0n b\u1ed9 l\u1ecbch s\u1eed tr\u00f2 chuy\u1ec7n v\u1edbi Tr\u1ee3 l\u00fd ph\u00e2n t\u00edch th\u1ecb tr\u01b0\u1eddng?")) return;
    state.seller.insightMessages = [];
    saveState();
    render();
    toast("\u0110\u00e3 x\u00f3a l\u1ecbch s\u1eed tr\u00f2 chuy\u1ec7n.");
    return;
  }
  const promptButton = event.target.closest("[data-insight-prompt]");
  if (promptButton) {
    sendSellerInsightMessage(promptButton.dataset.insightPrompt);
  }
});

document.addEventListener("submit", event => {
  if (event.target.id === "sellerInsightChatForm") {
    event.preventDefault();
    const input = document.getElementById("sellerInsightChatInput");
    if (!input) return;
    const value = input.value;
    sendSellerInsightMessage(value);
  }
});
