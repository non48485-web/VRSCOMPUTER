/* ==========================================================================
   VRS COMPUTER - AUTHENTIC PRODUCT DATABASE & INVENTORY
   Authoritative inventory with Cambodian market specs, bundles & dual currency
   ========================================================================== */

// Storage Keys for Admin Controller & Store Data
const STORAGE_KEYS = {
  SETTINGS: 'vrs_store_settings',
  PRODUCTS: 'vrs_custom_products',
  CATEGORIES: 'vrs_store_categories',
  BUILDER_PARTS: 'vrs_custom_builder_parts',
  HERO_BANNERS: 'vrs_hero_banners',
  ORDERS: 'vrs_store_orders',
  COUPONS: 'vrs_store_coupons',
  PIN: 'vrs_admin_pin'
};

// Default Store Settings
const DEFAULT_STORE_SETTINGS = {
  storeName: "VRS COMPUTER",
  tagline: "Premier Laptops, Custom Gaming PCs & Parts in Cambodia",
  hotline: "+855 98 871 314",
  hotlineRaw: "+85598871314",
  telegramHandle: "Sounvisal",
  telegramUrl: "https://t.me/Sounvisal",
  whatsappNumber: "85598871314",
  whatsappUrl: "https://api.whatsapp.com/send/?phone=85598871314",
  address: "VRS Computer Shop, Krong Chbar Mon, Cambodia",
  googleMapsUrl: "https://maps.app.goo.gl/yCtUfzkAvsytpT6A7?g_st=it",
  mapEmbedUrl: "https://maps.google.com/maps?q=VRS+Computer+Shop,+Krong+Chbar+Mon&t=&z=15&ie=UTF8&iwloc=&output=embed",
  hoursWeekday: "8:00 AM - 8:30 PM ICT",
  hoursSunday: "8:00 AM - 8:30 PM ICT",
  exchangeRateKHR: 4100,
  abaAccountName: "VISAL SOUN",
  abaUsdAccount: "013 997 388",
  abaKhrAccount: "013 997 391",
  abaQrImage: "assets/images/aba-khqr.png",
  tickerAnnouncement: "⚡ SPECIAL PROMO: Free Genuine Windows 11 Pro + 3 Years VIP Warranty on all Custom PC Builds & RTX Laptops • Fast Express Delivery Across Phnom Penh & All 24 Provinces!"
};

function getStoreSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (!parsed.googleMapsUrl) parsed.googleMapsUrl = DEFAULT_STORE_SETTINGS.googleMapsUrl;
      if (!parsed.mapEmbedUrl) parsed.mapEmbedUrl = DEFAULT_STORE_SETTINGS.mapEmbedUrl;
      if (!parsed.address || parsed.address.includes("Monivong")) {
        parsed.address = DEFAULT_STORE_SETTINGS.address;
      }
      return { ...DEFAULT_STORE_SETTINGS, ...parsed };
    }
  } catch (e) {
    console.warn('Error reading store settings:', e);
  }
  return { ...DEFAULT_STORE_SETTINGS };
}

function saveStoreSettings(settings) {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

let VRS_SETTINGS = getStoreSettings();
let EXCHANGE_RATE_KHR = VRS_SETTINGS.exchangeRateKHR || 4100;

// Official Default Hero Slideshow Banners
const DEFAULT_HERO_BANNERS = [
  { id: 'banner-1', image: 'assets/images/hero-gaming.jpg', title: 'RVS Next-Gen Gaming Laptops & Desktops', link: '#asus', order: 1 },
  { id: 'banner-2', image: 'assets/images/hero-creator.jpg', title: 'High-Performance Workstations & Creator Series', link: '#apple', order: 2 },
  { id: 'banner-3', image: 'assets/images/hero-custom-pc.jpg', title: 'Custom Liquid-Cooled Gaming PC Builds', link: '#sharedCatalog', order: 3 }
];

function loadHeroBanners() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HERO_BANNERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
      }
    }
  } catch (e) {
    console.warn('Error reading hero banners:', e);
  }
  return [...DEFAULT_HERO_BANNERS];
}

function saveHeroBanners(banners) {
  try {
    localStorage.setItem(STORAGE_KEYS.HERO_BANNERS, JSON.stringify(banners));
    window.HERO_BANNERS_DATA = banners;
  } catch (e) {
    console.error('Error saving hero banners:', e);
  }
}

var HERO_BANNERS_DATA = loadHeroBanners();

// Default Seed Products (Cambodian Market Hardware)
const DEFAULT_PRODUCTS_DATA = [];

// Dynamic Product Loader (Admin custom products take precedence)
function loadProductsData() {
  // The public catalog is loaded from data/products.json by shared-catalog.js.
  // Do not expose legacy browser-only product data in search or other widgets.
  return [];
}

var PRODUCTS_DATA = loadProductsData();

// ==================== STORE CATEGORIES SYSTEM (CC COMPUTER KH STRUCTURE) ====================
const DEFAULT_CATEGORIES = [
  { id: "cat-laptop", slug: "laptop", name: "LAPTOP", nameKh: "កុំព្យូទ័រយួរដៃ (Laptop)", icon: "💻", order: 1, active: true, desc: "Gaming, Ultrabooks & Apple MacBooks" },
  { id: "cat-desktop", slug: "desktop", name: "DESKTOP", nameKh: "កុំព្យូទ័រលើតុ (Desktop)", icon: "🖥️", order: 2, active: true, desc: "Custom Water-Cooled & Pre-Built Gaming PCs" },
  { id: "cat-pcpart", slug: "pcpart", name: "PC Part", nameKh: "គ្រឿងបន្លាស់ (PC Part)", icon: "⚙️", order: 3, active: true, desc: "CPUs, GPUs, Motherboards, RAM & Coolers" },
  { id: "cat-secondhand", slug: "secondhand", name: "second hand", nameKh: "មួយទឹក (Second Hand)", icon: "🔄", order: 4, active: true, desc: "Certified 99% Pre-Owned PCs & Laptops" },
  { id: "cat-peripherals", slug: "peripherals", name: "Peripherals", nameKh: "គ្រឿងបរិក្ខារ (Peripherals)", icon: "⌨️", order: 5, active: true, desc: "Gaming Mice, Mechanical Keyboards & Headsets" },
  { id: "cat-storage", slug: "storage", name: "Storage", nameKh: "អង្គចងចាំ (Storage SSD/HDD)", icon: "💾", order: 6, active: true, desc: "NVMe M.2 Gen4 SSDs & External Drives" },
  { id: "cat-network", slug: "network", name: "Network", nameKh: "ប្រព័ន្ធណេតវើក (Network/WiFi)", icon: "📡", order: 7, active: true, desc: "WiFi 6E/7 Routers, Mesh & Network Cards" },
  { id: "cat-speaker", slug: "speaker", name: "Speaker", nameKh: "បាស & កាស (Speaker/Audio)", icon: "🔊", order: 8, active: true, desc: "Hi-Fi Studio Monitors, Soundbars & Speakers" },
  { id: "cat-printer", slug: "printer", name: "Printer", nameKh: "ម៉ាស៊ីនព្រីន (Printer)", icon: "🖨️", order: 9, active: true, desc: "Laser, Ink Tank & Office Photo Printers" },
  { id: "cat-accessories", slug: "accessories", name: "Accessories", nameKh: "គ្រឿងបន្ថែម (Accessories)", icon: "🎒", order: 10, active: true, desc: "Bags, Sleeves, Hubs, Cables & Cleaners" }
];

function loadCategoriesData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
      }
    }
  } catch (e) {
    console.warn('Error loading custom categories:', e);
  }
  return [...DEFAULT_CATEGORIES];
}

function saveCategoriesData(categories) {
  try {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    window.CATEGORIES_DATA = categories;
  } catch (e) {
    console.error('Error saving categories:', e);
  }
}

var CATEGORIES_DATA = loadCategoriesData();

function getCategoryBySlug(slug) {
  if (!slug) return null;
  const s = slug.toLowerCase().trim();
  return CATEGORIES_DATA.find(c => c.slug.toLowerCase() === s) || null;
}

// Helper functions for Currency formatting
function formatPrice(usdPrice, currency = 'USD') {
  if (currency === 'KHR') {
    const khr = Math.round(usdPrice * EXCHANGE_RATE_KHR);
    return khr.toLocaleString('en-US') + ' ៛';
  }
  return '$' + usdPrice.toLocaleString('en-US');
}

function calculateSavings(original, current) {
  if (!original || original <= current) return 0;
  return original - current;
}

