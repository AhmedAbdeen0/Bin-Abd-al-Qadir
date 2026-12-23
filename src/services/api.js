/**
 * ============================================================================
 * Ben Abdelqader Coffee - API Service Layer
 * ============================================================================
 * كل البيانات من الباك إند الحقيقي فقط — لا يوجد بيانات ثابتة أو Mock
 * ============================================================================
 */

const API_BASE = import.meta.env.VITE_API_URL || '';
const BACKEND_HTTPS_ORIGIN = 'https://binabdelkader.runasp.net';
const BACKEND_HTTP_ORIGIN = 'http://binabdelkader.runasp.net';

export const resolveBackendImageUrl = (url = '') => {
  const clean = String(url || '').trim();
  if (!clean) return '';
  if (clean.startsWith(`${BACKEND_HTTPS_ORIGIN}/`)) {
    return `/backend-media/${clean.slice(BACKEND_HTTPS_ORIGIN.length + 1)}`;
  }
  if (clean.startsWith(`${BACKEND_HTTP_ORIGIN}/`)) {
    return `/backend-media/${clean.slice(BACKEND_HTTP_ORIGIN.length + 1)}`;
  }
  if (clean === BACKEND_HTTPS_ORIGIN || clean === BACKEND_HTTP_ORIGIN) return '';
  return clean;
};

// وزن القهوة
export const WEIGHTS = [
  { id: 'w1', name: 'ثمن كيلو',  ratio: 0.125, grams: '125 جم' },
  { id: 'w2', name: 'ربع كيلو',  ratio: 0.25,  grams: '250 جم' },
  { id: 'w3', name: 'نصف كيلو',  ratio: 0.5,   grams: '500 جم' },
  { id: 'w4', name: 'كيلو',      ratio: 1.0,   grams: '1000 جم' },
];

export const ROAST_LEVELS = ['فاتح', 'وسط', 'غامق'];

export const GRIND_TYPES = [
  'تركي ناعم',
  'حبوب كاملة',
  'إسبريسو',
  'فلتر',
  'فرنش برس',
];

export const DEFAULT_GRIND = 'تركي ناعم';

export const normalizeDeliveryZones = (rawZones) => {
  if (!Array.isArray(rawZones) || rawZones.length === 0) return [];
  const seen = new Set();
  const normalized = [];
  for (const item of rawZones) {
    const id = String(item?.id || '').trim();
    const name = String(item?.name ?? item?.areaSpace ?? '').trim();
    const parsedFee = Number(item?.fee ?? item?.price);
    const dedupeKey = name.toLowerCase();
    if (!name || seen.has(dedupeKey) || !Number.isFinite(parsedFee) || parsedFee < 0) continue;
    seen.add(dedupeKey);
    normalized.push({
      ...(id ? { id } : {}),
      name,
      fee: roundMoney(parsedFee),
    });
  }
  return normalized;
};

export const getDeliveryFee = (zoneName, zones = []) => {
  const list = Array.isArray(zones) ? zones : [];
  if (list.length === 0) return 0;
  const matched = zoneName ? list.find((z) => z.name === zoneName) : list[0];
  return matched ? roundMoney(matched.fee) : roundMoney(list[0].fee);
};

export const roundMoney = (val) => Math.round((Number(val) || 0) * 100) / 100;
export const formatMoney = (val) => roundMoney(val).toLocaleString('en-US', { maximumFractionDigits: 2 });

// مشروبات المحل
export const normalizeDrinks = (rawDrinks) => {
  if (!Array.isArray(rawDrinks) || rawDrinks.length === 0) return [];
  const normalized = [];
  for (const item of rawDrinks) {
    const id = String(item?.id || '').trim();
    const name = String(item?.name || '').trim();
    const parsedPrice = Number(item?.price);
    if (!name || !Number.isFinite(parsedPrice) || parsedPrice < 0) continue;
    normalized.push({
      ...(id ? { id } : {}),
      name,
      price: roundMoney(parsedPrice),
    });
  }
  return normalized;
};

// ============================================================================
// Helpers
// ============================================================================

const getStored = (key, fallback) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
};

const setStored = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
export const PASSWORD_HINT = 'كلمة السر 8 خانات على الأقل وتحتوي على حروف وأرقام.';

export const toCategoryId = (title = '') =>
  String(title)
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\u0621-\u064Aa-zA-Z0-9_-]/g, '');

export const STORE_WHATSAPP_NUMBER = '201043494556';

export const normalizeDigits = (value = '') =>
  String(value || '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

export const toEgyptWhatsAppUrl = (phone = STORE_WHATSAPP_NUMBER, text = '') => {
  const digits = normalizeDigits(phone).replace(/\D/g, '');
  if (!digits) return '';
  let normalized = digits;
  if (digits.startsWith('00')) normalized = digits.slice(2);
  else if (digits.startsWith('0')) normalized = `2${digits}`;
  else if (!digits.startsWith('20') && digits.length === 10) normalized = `20${digits}`;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${normalized}${query}`;
};

export const formatOrderCode = (id = '') => {
  const s = String(id || '');
  return isUUID(s) ? `#${s.slice(0, 8).toUpperCase()}` : s;
};

// رقم الطلب التسلسلي (1، 2، 3...) لو الباك إند بيرجّعه
const getBackendOrderNumber = (o = {}) => {
  const candidates = [o.orderNumber, o.orderNo, o.number, o.serialNumber, o.sequenceNumber];
  for (const c of candidates) {
    const n = Number(c);
    if (Number.isInteger(n) && n > 0) return n;
  }
  return 0;
};

// تنظيف الملاحظات: تجاهل الفاضي والقيمة التجريبية "string" القادمة من Swagger
export const cleanOrderNote = (note) => {
  const text = String(note ?? '').trim();
  if (!text || text.toLowerCase() === 'string') return '';
  return text;
};

// اسم العميل بيتخزّن جوه الملاحظات وقت إنشاء الطلب (لأن الباك إند مش بيستقبل حقل اسم)،
// وهنا بنقرأه ونشيله من نص الملاحظات المعروض
const CUSTOMER_NAME_IN_NOTE = /(?:^|\s—\s)اسم العميل:\s*([^—\n]+?)(?=\s—\s|\s*$)/;
export const extractCustomerNameFromNote = (note = '') => {
  const text = String(note ?? '');
  const match = text.match(CUSTOMER_NAME_IN_NOTE);
  if (!match) return { name: '', note: text };
  const cleaned = text.replace(CUSTOMER_NAME_IN_NOTE, '').replace(/^\s*—\s*/, '').trim();
  return { name: match[1].trim(), note: cleaned };
};

// لو الباك إند ما بعتش رقم تسلسلي: نرقّم الطلبات حسب وقت الإنشاء (الأقدم = 1)
export const assignSequentialOrderNumbers = (orders = []) => {
  if (!Array.isArray(orders)) return orders;
  const oldestFirst = [...orders].sort((a, b) => (a.t || 0) - (b.t || 0));
  const numberById = new Map();
  oldestFirst.forEach((o, i) => numberById.set(o.id, o.orderNumber || i + 1));
  return orders.map((o) => {
    const n = numberById.get(o.id);
    return { ...o, orderNumber: n, shortCode: o.shortCode || o.displayId, displayId: `#${n}` };
  });
};

const decodeJwtPayload = (token) => {
  try {
    const part = String(token || '').split('.')[1];
    if (!part) return {};
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
    const json = decodeURIComponent(
      Array.prototype.map
        .call(atob(base64 + pad), (c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return {};
  }
};

const fetchWithTimeout = async (url, options = {}, timeoutMs = 4500) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

const fetchWithRetry = async (url, options = {}, timeoutMs = 8000, retries = 1) => {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetchWithTimeout(url, options, timeoutMs);
    } catch {
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 450));
      }
    }
  }
  return null;
};

const isAdminRole = (role) => /admin/i.test(String(role || ''));

const getAdminToken = () => {
  try {
    return localStorage.getItem('bnabd_admin_token') || '';
  } catch {
    return '';
  }
};

const withAdminAuth = (headers = {}) => {
  const token = getAdminToken();
  if (!token) return headers;
  return { ...headers, Authorization: `Bearer ${token}` };
};

const weightToEnum = (name) => {
  if (name === 'ربع كيلو') return 250;
  if (name === 'نصف كيلو') return 500;
  if (name === 'كيلو') return 1000;
  return 125;
};

const enumToWeight = (value) => {
  const n = Number(value);
  if (n === 250 || value === 'QUARTER_KILO') return { name: 'ربع كيلو', ratio: 0.25 };
  if (n === 500 || value === 'HALF_KILO') return { name: 'نصف كيلو', ratio: 0.5 };
  if (n === 1000 || value === 'KILO') return { name: 'كيلو', ratio: 1 };
  return { name: 'ثمن كيلو', ratio: 0.125 };
};

const enumToVariant = (value) => {
  if (value === 2 || value === '2' || value === 'Spiced' || value === 'محوج') return 'محوج';
  if (value === 1 || value === '1' || value === 'Plain' || value === 'ساده') return 'ساده';
  return '';
};

const arabicApiError = (text, fallback) => {
  if (/smtp/i.test(text || '')) return 'الحساب ما اكتملش لأن سيرفر البريد قطع الاتصال.';
  if (/email.*(already|taken|exists|registered|used)|already exists/i.test(text || '')) {
    return 'البريد الإلكتروني ده مسجل بالفعل، سجّل دخول أو استخدم نسيت كلمة المرور.';
  }
  const clean = (text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return clean || fallback;
};

const dataUrlToBlob = (dataUrl) => {
  try {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    return new Blob([u8arr], { type: mime });
  } catch {
    return null;
  }
};

// صورة بلانك 1×1 للمنتجات بدون صورة (الباك إند يطلب صورة)
const DUMMY_PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const isUUID = (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

const weightNameToRatio = (weightName) => {
  const found = WEIGHTS.find((w) => w.name === weightName);
  return found ? found.ratio : 0.125;
};

const normalizeText = (v) => String(v || '').trim().toLowerCase();

export const parseShippingFromNote = (note = '') => {
  const text = String(note || '');
  if (!text) return { hasShippingInfo: false, shippingFee: 0, zoneName: '' };
  const matches = [...text.matchAll(/التوصيل(?:\s*\(([^:\n]+?)\))?\s*:\s*(?:(\d+(?:\.\d+)?)\s*ج\.م|مجاني)/g)];
  if (matches.length === 0) return { hasShippingInfo: false, shippingFee: 0, zoneName: '' };
  const last = matches[matches.length - 1];
  const zoneName = String(last[1] || '').trim();
  const fee = last[2] !== undefined ? roundMoney(Number(last[2])) : 0;
  return { hasShippingInfo: true, shippingFee: fee, zoneName };
};

export const getOrderTotals = (order) => {
  const total = roundMoney(Number(order?.total) || 0);
  const rawFee = order?.shippingFee;
  const hasExplicitFee = rawFee !== null && rawFee !== undefined && rawFee !== '';
  const parsedFromNote = !hasExplicitFee ? parseShippingFromNote(order?.note) : null;
  const hasShippingInfo =
    Boolean(order?.hasShippingInfo) || hasExplicitFee || Boolean(parsedFromNote?.hasShippingInfo);
  const shippingFee = hasExplicitFee
    ? roundMoney(Number(rawFee) || 0)
    : (parsedFromNote?.hasShippingInfo ? parsedFromNote.shippingFee : 0);

  const itemsSum = roundMoney(
    (order?.items || []).reduce((sum, item) => {
      if (!item || typeof item === 'string') return sum;
      const lineTotal = item.lineTotal ?? ((Number(item.price) || 0) * (Number(item.qty) || 1));
      return sum + (Number(lineTotal) || 0);
    }, 0)
  );

  const subtotal = order?.subtotal !== null && order?.subtotal !== undefined
    ? roundMoney(Number(order.subtotal) || 0)
    : (hasShippingInfo
        ? (itemsSum > 0 && Math.abs(total - (itemsSum + shippingFee)) < 0.01
            ? itemsSum
            : Math.max(0, roundMoney(total - shippingFee)))
        : total);

  return {
    subtotal,
    shippingFee,
    hasShippingInfo,
    total,
  };
};

export const buildOrderWhatsAppText = (order, { includeHeader = true } = {}) => {
  const itemsText = (order?.items || [])
    .map((i) => {
      if (typeof i === 'string') return `• ${i}`;
      const details = [
        i.variant ? `(${i.variant})` : '',
        i.roast ? `(تحميص ${i.roast})` : '',
        i.grind ? `(طحن ${i.grind})` : '',
        i.weight ? `[${i.weight}]` : '',
      ]
        .filter(Boolean)
        .join(' ');
      const linePrice = i.lineTotal ?? ((Number(i.price) || 0) * (Number(i.qty) || 1));
      return `• ${i.name}${details ? ` ${details}` : ''} × ${i.qty || 1}${linePrice > 0 ? ` = ${formatMoney(linePrice)} ج.م` : ''}`;
    })
    .join('\n');

  const { subtotal, shippingFee, hasShippingInfo, total } = getOrderTotals(order);
  const lines = [
    includeHeader ? 'طلب جديد من موقع بن عبدالقادر:' : '',
    order?.id ? `رقم الطلب: ${order.displayId || formatOrderCode(order.id)}` : '',
    order?.name ? `الاسم: ${order.name}` : '',
    order?.phone ? `الموبايل: ${order.phone}` : '',
    order?.gov || order?.addr
      ? `العنوان: ${[order.gov, order.addr].filter(Boolean).join(' - ')}`
      : '',
    order?.note ? `ملاحظات: ${order.note}` : '',
    '',
    'الأصناف:',
    itemsText,
    '',
    `مجموع الأصناف: ${formatMoney(subtotal)} ج.م`,
    hasShippingInfo
      ? `التوصيل: ${shippingFee > 0 ? `${formatMoney(shippingFee)} ج.م` : 'مجاني'}`
      : '',
    `الإجمالي المطلوب: ${formatMoney(total)} ج.م (الدفع عند الاستلام)`,
  ];

  return lines.filter((line, idx, arr) => !(line === '' && (idx === 0 || arr[idx - 1] === ''))).join('\n');
};

const ORDER_META_KEY = 'bnabd_order_meta';

const getOrderMetaMap = () => getStored(ORDER_META_KEY, {});

const saveOrderMeta = (id, patch = {}) => {
  if (!id) return;
  const current = getOrderMetaMap();
  const existing = current[id] || {};
  const nextEntry = {
    ...existing,
    ...(patch.eta !== undefined ? { eta: patch.eta } : {}),
    ...(patch.reason !== undefined ? { reason: patch.reason } : {}),
    updatedAt: Date.now(),
  };
  setStored(ORDER_META_KEY, { ...current, [id]: nextEntry });
};

const resolveDtoTotals = (o, mappedItems) => {
  const rawTotal = roundMoney(o.total);
  const rawSubTotalVal = o.subTotal ?? o.subtotal;
  const hasBackendSubTotal =
    rawSubTotalVal !== null && rawSubTotalVal !== undefined && rawSubTotalVal !== '' && Number(rawSubTotalVal) > 0;
  const backendSubTotal = hasBackendSubTotal ? roundMoney(Number(rawSubTotalVal)) : null;

  const explicitFee = o.deliveryPrice ?? o.shippingFee ?? o.deliveryFee ?? o.shippingPrice;
  const hasExplicitFee = explicitFee !== null && explicitFee !== undefined && explicitFee !== '';
  const explicitFeeNum = hasExplicitFee ? roundMoney(Number(explicitFee) || 0) : null;
  const parsedFromNote = parseShippingFromNote(o.productDescription);

  // Legacy orders stored before backend added deliveryPrice may return deliveryPrice: 0
  // while the note explicitly carries a non-zero delivery fee and total == subTotal.
  const isLegacyZeroOverride =
    explicitFeeNum === 0 &&
    parsedFromNote.hasShippingInfo &&
    parsedFromNote.shippingFee > 0 &&
    (backendSubTotal === null || Math.abs(rawTotal - backendSubTotal) < 0.01);

  if (hasBackendSubTotal && hasExplicitFee && !isLegacyZeroOverride) {
    const computedTotal = rawTotal > 0 ? rawTotal : roundMoney(backendSubTotal + explicitFeeNum);
    return {
      subtotal: backendSubTotal,
      shippingFee: explicitFeeNum,
      hasShippingInfo: true,
      total: computedTotal,
    };
  }

  const hasShippingInfo = hasExplicitFee || parsedFromNote.hasShippingInfo;
  const shippingFee = isLegacyZeroOverride
    ? parsedFromNote.shippingFee
    : hasExplicitFee
      ? explicitFeeNum
      : (parsedFromNote.hasShippingInfo ? parsedFromNote.shippingFee : null);

  if (!hasShippingInfo || !shippingFee) {
    return {
      subtotal: backendSubTotal ?? rawTotal,
      shippingFee,
      hasShippingInfo,
      total: rawTotal,
    };
  }

  const unitQtySum = roundMoney(
    mappedItems.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0)
  );
  const rawPriceSum = roundMoney(
    mappedItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0)
  );
  const matchesItemsSubtotal =
    (unitQtySum > 0 && Math.abs(rawTotal - unitQtySum) < 0.01) ||
    (rawPriceSum > 0 && Math.abs(rawTotal - rawPriceSum) < 0.01);
  const alreadyIncludesShipping =
    (unitQtySum > 0 && Math.abs(rawTotal - (unitQtySum + shippingFee)) < 0.01) ||
    (rawPriceSum > 0 && Math.abs(rawTotal - (rawPriceSum + shippingFee)) < 0.01);

  if (alreadyIncludesShipping && !matchesItemsSubtotal) {
    return {
      subtotal: backendSubTotal ?? roundMoney(rawTotal - shippingFee),
      shippingFee,
      hasShippingInfo: true,
      total: rawTotal,
    };
  }

  const baseSubTotal = backendSubTotal ?? rawTotal;
  return {
    subtotal: baseSubTotal,
    shippingFee,
    hasShippingInfo: true,
    total: roundMoney(baseSubTotal + shippingFee),
  };
};

const isPlaceholderCustomerName = (name) => {
  const n = normalizeText(name);
  return !n || n === 'order' || n === 'عميل';
};

const extractEmailPrefix = (email) => {
  const clean = String(email || '').trim();
  return clean.includes('@') ? clean.split('@')[0].trim() : '';
};

export const enrichOrderWithProducts = (order, products = []) => {
  if (!order || typeof order !== 'object') return order;

  const productList = Array.isArray(products) ? products : [];
  const byId = new Map(
    productList
      .filter((p) => p?.id)
      .map((p) => [String(p.id).toLowerCase(), p])
  );
  const byName = new Map(
    productList
      .filter((p) => p?.name)
      .map((p) => [normalizeText(p.name), p])
  );

  const hasExplicitField = Object.prototype.hasOwnProperty.call(order, '_explicitCustomerName');
  const explicitCustomerName = hasExplicitField
    ? (!isPlaceholderCustomerName(order._explicitCustomerName) ? String(order._explicitCustomerName).trim() : '')
    : (!isPlaceholderCustomerName(order.name) ? String(order.name).trim() : '');
  const emailPrefix = order._emailPrefix || extractEmailPrefix(order.email);
  const detectedUsernames = [];

  const resolvedItems = (order.items || []).map((item) => {
    if (typeof item === 'string') return item;

    const itemProdId = String(item.productId || item.prouctId || '').trim().toLowerCase();
    const explicitItemName = String(item.explicitProductName || '').trim();
    const rawItemName = String(item.rawName ?? item.name ?? '').trim();

    let matchedProduct = itemProdId ? byId.get(itemProdId) : null;

    if (!matchedProduct && explicitItemName) {
      matchedProduct = byName.get(normalizeText(explicitItemName)) || null;
    }

    if (!matchedProduct && rawItemName) {
      matchedProduct = byName.get(normalizeText(rawItemName)) || null;
    }

    let priceMatches = [];
    if (!matchedProduct && productList.length > 0) {
      const ratio = weightNameToRatio(item.weight);
      const itemPrice = Number(item.price) || 0;
      const itemQty = Number(item.qty) || 1;

      priceMatches = productList.filter((p) => {
        const variants = Array.isArray(p.variants) && p.variants.length > 0
          ? p.variants
          : [{ name: '', price: Number(p.price) || 0 }];
        return variants.some((v) => {
          const variantMatches = !item.variant || !v.name || v.name === item.variant;
          if (!variantMatches) return false;
          const basePrice = Number(v.price) || 0;
          const expectedUnit = Math.round(basePrice * ratio);
          return (
            expectedUnit === itemPrice ||
            Math.round(expectedUnit * itemQty) === itemPrice ||
            Math.round(basePrice) === itemPrice
          );
        });
      });

      if (priceMatches.length === 1) {
        matchedProduct = priceMatches[0];
      }
    }

    const rawMatchesKnownProduct = !!(rawItemName && byName.has(normalizeText(rawItemName)));
    const looksLikeUsernameHandle = /^[A-Za-z0-9._@+-]+$/.test(rawItemName);

    const isSwappedUsername =
      !!rawItemName &&
      !rawMatchesKnownProduct &&
      (
        (matchedProduct && normalizeText(matchedProduct.name) !== normalizeText(rawItemName)) ||
        priceMatches.length > 0 ||
        (explicitCustomerName && normalizeText(rawItemName) === normalizeText(explicitCustomerName)) ||
        (emailPrefix && normalizeText(rawItemName) === normalizeText(emailPrefix)) ||
        (!explicitCustomerName && productList.length > 0 && looksLikeUsernameHandle)
      );

    if (isSwappedUsername) {
      detectedUsernames.push(rawItemName);
    }

    let resolvedItemName;
    if (matchedProduct) {
      resolvedItemName = matchedProduct.name;
    } else if (isSwappedUsername) {
      resolvedItemName =
        priceMatches.length > 1
          ? priceMatches.map((p) => p.name).join(' / ')
          : 'صنف قهوة بن عبدالقادر';
    } else {
      resolvedItemName = explicitItemName || rawItemName || 'صنف قهوة بن عبدالقادر';
    }

    const matchedVariant = matchedProduct?.variants?.find((v) => !item.variant || v.name === item.variant)
      || matchedProduct?.variants?.[0];
    const kiloPrice = Number(matchedVariant?.price ?? matchedProduct?.price ?? item.kiloPrice) || 0;
    const ratio = weightNameToRatio(item.weight);
    const qty = Number(item.qty) || 1;
    const rawItemPrice = Number(item.price) || 0;
    const expectedUnit = kiloPrice > 0 ? Math.round(kiloPrice * ratio) : 0;
    const isRawLineTotal = qty > 1 && expectedUnit > 0 && rawItemPrice === expectedUnit * qty;
    const unitPrice = isRawLineTotal ? expectedUnit : (rawItemPrice || expectedUnit);
    const lineTotal = isRawLineTotal ? rawItemPrice : unitPrice * qty;

    return {
      ...item,
      productId: matchedProduct?.id || item.productId || '',
      name: resolvedItemName,
      img: matchedProduct?.img || item.img || '',
      category: matchedProduct?.cat || item.category || '',
      beans: Array.isArray(matchedProduct?.beans) && matchedProduct.beans.length > 0
        ? matchedProduct.beans
        : (Array.isArray(item.beans) ? item.beans : []),
      kiloPrice,
      unitPrice,
      lineTotal,
    };
  });

  const resolvedCustomerName =
    explicitCustomerName ||
    detectedUsernames[0] ||
    emailPrefix ||
    'عميل';

  return {
    ...order,
    name: resolvedCustomerName,
    items: resolvedItems,
  };
};

export const enrichOrdersWithProducts = (orders = [], products = []) =>
  Array.isArray(orders) ? orders.map((o) => enrichOrderWithProducts(o, products)) : [];

const mapOrderDto = (o, idx = 0, products = []) => {
  const fullAddr = String(o.address || '').trim();
  const sepIdx = fullAddr.indexOf(' - ');
  const govFromAddr = sepIdx >= 0 ? fullAddr.slice(0, sepIdx).trim() : '';
  const addrFromAddr = sepIdx >= 0 ? fullAddr.slice(sepIdx + 3).trim() : fullAddr;
  const backendArea = String(o.areaSpace || '').trim();
  const gov = backendArea || govFromAddr || (sepIdx < 0 ? fullAddr : '');
  const addr = sepIdx >= 0
    ? (backendArea && govFromAddr && govFromAddr !== backendArea ? fullAddr : addrFromAddr)
    : (backendArea ? fullAddr : '');

  const noteInfo = extractCustomerNameFromNote(o.productDescription);

  const explicitCustomerName = [
    // الاسم المحفوظ مع الطلب له الأولوية، وبعده اسم المستخدم، وبعده باقي الأسماء
    noteInfo.name,
    o.userName,
    o.username,
    o.user?.userName,
    o.user?.username,
    o.customerName,
    o.disPlayName,
    o.displayName,
    o.fullName,
    o.clientName,
    o.buyerName,
    o.user?.displayName,
    o.user?.disPlayName,
    o.user?.fullName,
    o.user?.name,
    o.name,
  ]
    .map((v) => String(v || '').trim())
    .find((v) => !isPlaceholderCustomerName(v)) || '';

  const email = String(o.email || o.buyerEmail || o.user?.email || '').trim();
  const emailPrefix = extractEmailPrefix(email);

  const rawDate = o.orderDate || o.createdAt || o.createdDate || o.date;
  const parsedTs = rawDate ? Date.parse(rawDate) : NaN;

  const mappedItems = (o.orderItemDtos || []).map((i) => {
    const desc = String(i.productDescription || i.description || '');
    const roastMatch = desc.match(/تحميص\s+(فاتح|وسط|غامق)/);
    const grindMatch = desc.match(/طحن:\s*([^•|\n]+)/);
    return {
      productId: i.prouctId || i.productId || i.product?.id || '',
      explicitProductName: String(i.product?.name || i.itemName || i.productTitle || i.title || '').trim(),
      rawName: String(i.productName || '').trim(),
      name: String(i.productName || '').trim(),
      price: i.price,
      qty: i.quantity,
      variant: enumToVariant(i.coffeeVariant) || (i.coffeeVariant || ''),
      roast: roastMatch ? roastMatch[1] : '',
      grind: grindMatch ? grindMatch[1].trim() : '',
      weight: enumToWeight(i.coffeeWeight).name,
    };
  });

  const totals = resolveDtoTotals(o, mappedItems);
  const localMeta = getOrderMetaMap()[o.id] || {};
  const backendOrderNumber = getBackendOrderNumber(o);
  const stableDisplayId = backendOrderNumber
    ? `#${backendOrderNumber}`
    : isUUID(o.id)
      ? formatOrderCode(o.id)
      : (o.id ? String(o.id) : `طلب #${idx + 1}`);

  const mapped = {
    id: o.id,
    orderNumber: backendOrderNumber || undefined,
    displayId: stableDisplayId,
    name: explicitCustomerName || emailPrefix || 'عميل',
    _explicitCustomerName: explicitCustomerName,
    _emailPrefix: emailPrefix,
    phone: o.phoneNumber,
    email,
    acct: o.phoneNumber,
    addr,
    gov,
    note: cleanOrderNote(noteInfo.note),
    eta: o.eta || localMeta.eta || '',
    reason: o.reason || localMeta.reason || '',
    subtotal: totals.subtotal,
    shippingFee: totals.shippingFee,
    hasShippingInfo: totals.hasShippingInfo,
    total: totals.total,
    status:
      o.orderStatus === 'Pending' ? 'جديد'
      : o.orderStatus === 'PaymentRecevied' ? 'مقبول'
      : o.orderStatus === 'PaymentFailed' ? 'مرفوض'
      : ['Done', 'Delivered', 'Completed', 4, '4'].includes(o.orderStatus) ? 'تم التسليم'
      : o.orderStatus,
    rawStatus: o.orderStatus,
    items: mappedItems,
    t: !Number.isNaN(parsedTs) ? parsedTs : Date.now(),
  };

  return products.length > 0 ? enrichOrderWithProducts(mapped, products) : mapped;
};

// ============================================================================
// API
// ============================================================================

export const api = {

  // --------------------------------------------------------------------------
  // 1. المنتجات — /api/Product
  // --------------------------------------------------------------------------
  async getProducts() {
    try {
      const [prodRes, catRes, beanRes] = await Promise.all([
        fetchWithRetry(`${API_BASE}/api/Product`),
        fetchWithRetry(`${API_BASE}/api/Category`),
        fetchWithRetry(`${API_BASE}/api/Bean`),
      ]);

      const backendProducts = prodRes?.ok ? await prodRes.json() : [];
      const categories     = catRes?.ok  ? await catRes.json()  : [];
      const beans          = beanRes?.ok ? await beanRes.json() : [];

      const catMap  = Object.fromEntries((Array.isArray(categories) ? categories : []).map((c) => [c.id, c.name]));
      const beanMap = Object.fromEntries((Array.isArray(beans) ? beans : []).map((b) => [b.id, b.name]));

      if (!Array.isArray(backendProducts)) return [];

      return backendProducts.map((p) => {
        const catName  = catMap[p.categoryId] || p.category || 'عام';
        const variants = [];
        if (p.spicedPrice && p.spicedPrice > 0) {
          // SpicedPrice from the backend is the add-on only, not the total with the kilo price
          const spiced = p.price + p.spicedPrice;
          variants.push({ name: 'ساده',  price: p.price });
          variants.push({ name: 'محوج', price: spiced  });
        } else {
          variants.push({ name: '', price: p.price });
        }
        return {
          id:         p.id,
          name:       p.name,
          cat:        catName,
          categoryId: p.categoryId,
          beanTypeIds: Array.isArray(p.beans) ? p.beans.filter(isUUID) : [],
          beans:      Array.isArray(p.beans) ? p.beans.map((bId) => beanMap[bId] || (isUUID(bId) ? '' : bId)).filter(Boolean) : [],
          variants,
          spicePrice: Number(p.spicedPrice) > 0 ? Number(p.spicedPrice) : 0,
          available:  p.isValid !== false,
          img:        resolveBackendImageUrl(p.pictureUrl),
        };
      });
    } catch {
      return [];
    }
  },

  async saveProduct(product) {
    try {
      const formData = new FormData();
      const editing  = isUUID(product.id);

      if (editing) formData.append('Id', product.id);
      formData.append('Name', product.name);

      const basePrice   = product.variants?.[0]?.price || product.price || 0;
      // Spice price is the add-on per kilo on its own (0 = no spiced option)
      const spicedPrice = Number(product.spicePrice) > 0 ? Number(product.spicePrice) : 0;
      formData.append('Price', basePrice);
      // New products: only send SpicedPrice when there is one (as before).
      // Editing: also send 0 so an existing spice price can be cleared.
      if (spicedPrice > 0 || editing) formData.append('SpicedPrice', spicedPrice);
      formData.append('IsValid', String(product.available !== false));

      // Resolve CategoryId
      let resolvedCatId = product.categoryId || null;
      if (!resolvedCatId) {
        const catsRaw = await fetch(`${API_BASE}/api/Category`).then((r) => (r.ok ? r.json() : [])).catch(() => []);
        const cats = Array.isArray(catsRaw) ? catsRaw : [];
        let found = cats.find((c) => c.name === product.cat);
        if (!found && product.cat) {
          await fetch(`${API_BASE}/api/Category`, {
            method: 'POST',
            headers: withAdminAuth({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ name: product.cat }),
          }).catch(() => {});
          const refreshedRaw = await fetch(`${API_BASE}/api/Category`).then((r) => (r.ok ? r.json() : [])).catch(() => []);
          const refreshed = Array.isArray(refreshedRaw) ? refreshedRaw : [];
          found = refreshed.find((c) => c.name === product.cat);
        }
        if (found) resolvedCatId = found.id;
        else if (cats[0]) resolvedCatId = cats[0].id;
        else {
          const prodsRaw = await fetch(`${API_BASE}/api/Product`).then((r) => (r.ok ? r.json() : [])).catch(() => []);
          const prods = Array.isArray(prodsRaw) ? prodsRaw : [];
          const fromProd = prods.find((p) => p.category === product.cat && p.categoryId) || prods.find((p) => p.categoryId);
          if (fromProd) resolvedCatId = fromProd.categoryId;
        }
      }
      if (resolvedCatId) formData.append('CategoryId', resolvedCatId);

      // Resolve BeanTypeIds
      if (Array.isArray(product.beanTypeIds) && product.beanTypeIds.length > 0) {
        product.beanTypeIds.forEach((bId) => formData.append('BeanTypeId', bId));
      } else if (Array.isArray(product.beans) && product.beans.length > 0) {
        const existingRaw = await fetch(`${API_BASE}/api/Bean`).then((r) => (r.ok ? r.json() : [])).catch(() => []);
        const existingBeans = Array.isArray(existingRaw) ? existingRaw : [];
        const beanMap = new Map(existingBeans.map((b) => [b.name, b.id]));
        for (const bName of product.beans) {
          let bId = beanMap.get(bName);
          if (!bId && !isUUID(bName)) {
            await fetch(`${API_BASE}/api/Bean`, {
              method: 'POST',
              headers: withAdminAuth({ 'Content-Type': 'application/json' }),
              body: JSON.stringify({ name: bName }),
            }).catch(() => {});
            const refreshedRaw = await fetch(`${API_BASE}/api/Bean`).then((r) => (r.ok ? r.json() : [])).catch(() => []);
            const refreshed = Array.isArray(refreshedRaw) ? refreshedRaw : [];
            bId = refreshed.find((b) => b.name === bName)?.id;
            if (bId) beanMap.set(bName, bId);
          } else if (isUUID(bName)) {
            bId = bName;
          }
          if (bId) formData.append('BeanTypeId', bId);
        }
      }

      // Attach image (preserve existing remote/proxied image when editing without a new upload)
      if (product.file instanceof Blob) {
        formData.append('PictureUrl', product.file, product.file.name || 'product.jpg');
      } else if (typeof product.img === 'string' && product.img.startsWith('data:')) {
        const blob = dataUrlToBlob(product.img);
        formData.append('PictureUrl', blob || dataUrlToBlob('data:image/png;base64,' + DUMMY_PNG_BASE64), 'product.jpg');
      } else if (typeof product.img === 'string' && product.img.trim()) {
        let existingBlob = null;
        try {
          const imgRes = await fetchWithTimeout(product.img, {}, 4000);
          if (imgRes?.ok) existingBlob = await imgRes.blob();
        } catch {
          existingBlob = null;
        }
        const ext = existingBlob?.type?.includes('png') ? 'png' : 'jpg';
        formData.append(
          'PictureUrl',
          existingBlob || dataUrlToBlob('data:image/png;base64,' + DUMMY_PNG_BASE64),
          existingBlob ? `product.${ext}` : 'product.png'
        );
      } else {
        formData.append('PictureUrl', dataUrlToBlob('data:image/png;base64,' + DUMMY_PNG_BASE64), 'product.png');
      }

      const res = await fetch(`${API_BASE}/api/Product`, {
        method: editing ? 'PUT' : 'POST',
        headers: withAdminAuth(),
        body: formData,
      });

      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        return { ...product, id: data.id || product.id };
      }
      const errText = await res.text().catch(() => '');
      throw new Error(arabicApiError(errText, 'فشل حفظ المنتج في السيرفر'));
    } catch (err) {
      console.error('saveProduct error:', err);
      throw err;
    }
  },

  async deleteProduct(id) {
    if (!isUUID(id)) return { success: false };
    const res = await fetch(`${API_BASE}/api/Product/${id}`, { method: 'DELETE', headers: withAdminAuth() });
    if (!res.ok) throw new Error('فشل حذف المنتج');
    return { success: true };
  },

  // --------------------------------------------------------------------------
  // 2. الطلبات — /api/Order
  // --------------------------------------------------------------------------
  async getOrders() {
    if (!getAdminToken()) return [];
    try {
      const res = await fetchWithRetry(`${API_BASE}/api/Order`, { headers: withAdminAuth() });
      if (!res) return null;
      if (res.status === 401 || res.status === 403) return [];
      if (!res.ok) return null;
      const orders = await res.json();
      if (!Array.isArray(orders)) return [];
      const mapped = orders.map((o, idx) => mapOrderDto(o, idx));
      return assignSequentialOrderNumbers(mapped).sort((a, b) => b.t - a.t);
    } catch {
      return null;
    }
  },

  async getCustomerOrders(phone) {
    try {
      const user = getStored('bnabd_current_user', null);
      const headers = user?.token ? { Authorization: `Bearer ${user.token}` } : {};
      const res = await fetchWithRetry(`${API_BASE}/api/Order/UserOrders`, {
        headers,
        credentials: 'include',
      });
      if (res && res.ok) {
        const list = await res.json();
        if (Array.isArray(list)) {
          return list.map((o, idx) => mapOrderDto(o, idx)).sort((a, b) => b.t - a.t);
        }
      }
      if (!getAdminToken()) return [];
      const all = await this.getOrders();
      if (!Array.isArray(all)) return null;
      return all.filter((o) => o.phone === phone || o.acct === phone);
    } catch {
      return null;
    }
  },

  async createOrder(orderData) {
    try {
      const user  = getStored('bnabd_current_user', null);
      const token = user?.token || '';

      // الباك إند ينشئ الطلب من السلة المسجلة في /api/Basket (عبر التوكن أو كوكي الضيف GuestId)
      const items = orderData.items || [];
      if (items.length > 0) {
        const basketSynced = await this.saveBasket(items, token);
        if (!basketSynced?.success) {
          throw new Error('تعذر مزامنة السلة مع السيرفر قبل إرسال الطلب.');
        }
      }

      const normalizedPhone = normalizeDigits(orderData.phone).replace(/\D/g, '');
      const deliveryPrice = roundMoney(Number(orderData.shippingFee) || 0);
      const payload = {
        ...(isUUID(orderData.deliveryId) ? { deliveryId: orderData.deliveryId } : {}),
        phoneNumber:   normalizedPhone || orderData.phone,
        name:          String(orderData.name || '').trim(),
        address:       `${orderData.gov ? orderData.gov + ' - ' : ''}${orderData.addr || ''}`,
        description:   orderData.note || '',
        deliveryPrice,
      };

      const res = await fetch(`${API_BASE}/api/Order`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(arabicApiError(errText, 'فشل إرسال الطلب'));
      }
      const created = await res.json().catch(() => null);
      const createdId = created?.id || String(Date.now()).slice(-6);
      const createdNumber = getBackendOrderNumber(created || {});
      const displayId = createdNumber
        ? `#${createdNumber}`
        : isUUID(createdId) ? formatOrderCode(createdId) : `طلب #${createdId}`;
      const backendSubTotal = created?.subTotal ?? created?.subtotal;
      const backendDelivery = created?.deliveryPrice ?? created?.shippingFee;
      const backendTotal = created?.total;
      const resolvedSubTotal = backendSubTotal !== undefined && backendSubTotal !== null
        ? roundMoney(backendSubTotal)
        : roundMoney(orderData.subtotal);
      const resolvedDelivery = backendDelivery !== undefined && backendDelivery !== null
        ? roundMoney(backendDelivery)
        : deliveryPrice;
      const resolvedTotal = backendTotal !== undefined && backendTotal !== null && Number(backendTotal) > 0
        ? roundMoney(backendTotal)
        : roundMoney(resolvedSubTotal + resolvedDelivery);

      return {
        id: createdId,
        displayId,
        t: Date.now(),
        status: 'جديد',
        ...orderData,
        gov: String(created?.areaSpace || '').trim() || orderData.gov,
        phone: payload.phoneNumber,
        subtotal: resolvedSubTotal,
        shippingFee: resolvedDelivery,
        hasShippingInfo: true,
        total: resolvedTotal,
      };
    } catch (err) {
      console.error('createOrder error:', err);
      throw err;
    }
  },

  async updateOrderStatus(id, patch) {
    if (!isUUID(id)) return null;
    // 1 = Pending, 2 = PaymentRecevied, 3 = PaymentFailed, 4 = Done
    let statusCode = 1;
    if (patch.status === 'مقبول') statusCode = 2;
    else if (patch.status === 'مرفوض') statusCode = 3;
    else if (patch.status === 'تم التسليم') statusCode = 4;

    const res = await fetch(`${API_BASE}/api/Order?id=${id}&orderStatus=${statusCode}`, {
      method: 'PATCH',
      headers: withAdminAuth(),
    });
    if (!res.ok) throw new Error('فشل تحديث الطلب');
    saveOrderMeta(id, patch);
    return { id, ...patch, t2: Date.now() };
  },

  // --------------------------------------------------------------------------
  // 3. أنواع البن — /api/Bean
  // --------------------------------------------------------------------------
  async getBeans() {
    try {
      const res = await fetchWithRetry(`${API_BASE}/api/Bean`);
      if (!res?.ok) return [];
      const beans = await res.json();
      return Array.isArray(beans) ? beans : [];
    } catch {
      return [];
    }
  },

  async saveBean(bean) {
    const res = await fetch(`${API_BASE}/api/Bean`, {
      method: 'POST',
      headers: withAdminAuth({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ name: bean.name }),
    });
    if (!res.ok) throw new Error('فشل حفظ نوع البن');
    const data = await res.json().catch(() => ({}));
    return { id: data.id || bean.id, name: bean.name };
  },

  async deleteBean(id) {
    if (!isUUID(id)) return { success: false };
    const res = await fetch(`${API_BASE}/api/Bean/${id}`, { method: 'DELETE', headers: withAdminAuth() });
    if (!res.ok) throw new Error('فشل حذف نوع البن');
    return { success: true };
  },

  // --------------------------------------------------------------------------
  // 4. الفئات — /api/Category
  // --------------------------------------------------------------------------
  async getCategories() {
    try {
      const res = await fetchWithRetry(`${API_BASE}/api/Category`);
      if (!res?.ok) return [];
      const list = await res.json();
      if (!Array.isArray(list)) return [];
      return list.map((c) => ({ id: c.id, name: c.name, title: c.name, desc: '' }));
    } catch {
      return [];
    }
  },

  async saveCategory(cat) {
    const res = await fetch(`${API_BASE}/api/Category`, {
      method: 'POST',
      headers: withAdminAuth({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ name: cat.name || cat.title }),
    });
    if (!res.ok) throw new Error('فشل حفظ الفئة');
    return await res.json().catch(() => cat);
  },

  async deleteCategory(id) {
    if (!isUUID(id)) return { success: false };
    const res = await fetch(`${API_BASE}/api/Category/${id}`, { method: 'DELETE', headers: withAdminAuth() });
    if (!res.ok) throw new Error('فشل حذف الفئة');
    return { success: true };
  },

  // --------------------------------------------------------------------------
  // 5. صور الغلاف — localStorage فقط (الباك إند لا يدعمها)
  // --------------------------------------------------------------------------
  async getCovers() {
    return getStored('bnabd_covers', []);
  },

  async saveCover(cover) {
    const covers = getStored('bnabd_covers', []);
    const id  = cover.id || `cov_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const idx = covers.findIndex((c) => c.id === id);
    const item = { id, active: true, order: covers.length, ...cover };
    if (idx >= 0) covers[idx] = { ...covers[idx], ...cover };
    else covers.push(item);
    setStored('bnabd_covers', covers);
    return item;
  },

  async deleteCover(id) {
    setStored('bnabd_covers', getStored('bnabd_covers', []).filter((c) => c.id !== id));
    return { success: true };
  },

  // --------------------------------------------------------------------------
  // 5b. مشروبات المحل — /api/Drink
  // --------------------------------------------------------------------------
  async getInStoreDrinks() {
    try {
      const res = await fetchWithRetry(`${API_BASE}/api/Drink`);
      if (!res?.ok) return [];
      const list = await res.json().catch(() => null);
      return normalizeDrinks(list);
    } catch {
      return [];
    }
  },

  async saveInStoreDrink(drink) {
    const cleanName = String(drink?.name || '').trim();
    const numPrice = Number(drink?.price);
    if (!cleanName) throw new Error('اكتب اسم المشروب');
    if (!Number.isFinite(numPrice) || numPrice <= 0) throw new Error('اكتب سعر مشروب صحيح');

    const isEdit = isUUID(drink?.id);
    const payload = isEdit
      ? { id: drink.id, name: cleanName, price: roundMoney(numPrice) }
      : { name: cleanName, price: roundMoney(numPrice) };

    const res = await fetch(`${API_BASE}/api/Drink`, {
      method: isEdit ? 'PUT' : 'POST',
      headers: withAdminAuth({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(
        arabicApiError(errText, isEdit ? 'فشل تحديث المشروب في السيرفر' : 'فشل إضافة المشروب في السيرفر')
      );
    }

    const saved = await res.json().catch(() => null);
    return {
      ...(saved?.id || drink?.id ? { id: saved?.id || drink.id } : {}),
      name: String(saved?.name || cleanName).trim(),
      price: roundMoney(saved?.price ?? numPrice),
    };
  },

  async deleteInStoreDrink(id) {
    if (!isUUID(id)) return { success: false };
    const res = await fetch(`${API_BASE}/api/Drink/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: withAdminAuth(),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(arabicApiError(errText, 'فشل حذف المشروب من السيرفر'));
    }
    return { success: true };
  },

  // --------------------------------------------------------------------------
  // 5c. مناطق التوصيل — /api/Delivery
  // --------------------------------------------------------------------------
  async getDeliveryZones() {
    try {
      const res = await fetchWithRetry(`${API_BASE}/api/Delivery`);
      if (!res?.ok) return { ok: false, zones: [] };
      const list = await res.json().catch(() => null);
      if (!Array.isArray(list)) return { ok: false, zones: [] };
      return { ok: true, zones: normalizeDeliveryZones(list) };
    } catch {
      return { ok: false, zones: [] };
    }
  },

  async createDeliveryZone(zone) {
    const cleanName = String(zone?.name ?? zone?.areaSpace ?? '').trim();
    const numFee = Number(zone?.fee ?? zone?.price);
    if (!cleanName) throw new Error('اكتب اسم المركز أو المنطقة');
    if (!Number.isFinite(numFee) || numFee < 0) throw new Error('اكتب سعر توصيل صحيح (0 أو أكبر)');

    const res = await fetch(`${API_BASE}/api/Delivery`, {
      method: 'POST',
      headers: withAdminAuth({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        areaSpace: cleanName,
        price: roundMoney(numFee),
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(arabicApiError(errText, 'فشل إضافة مركز التوصيل في السيرفر'));
    }
    const created = await res.json().catch(() => null);
    return {
      ...(created?.id ? { id: created.id } : {}),
      name: String(created?.areaSpace || cleanName).trim(),
      fee: roundMoney(created?.price ?? numFee),
    };
  },

  async updateDeliveryZone(zone) {
    const id = String(zone?.id || '').trim();
    const cleanName = String(zone?.name ?? zone?.areaSpace ?? '').trim();
    const numFee = Number(zone?.fee ?? zone?.price);
    if (!isUUID(id)) throw new Error('معرف منطقة التوصيل غير صالح');
    if (!cleanName) throw new Error('اكتب اسم المركز أو المنطقة');
    if (!Number.isFinite(numFee) || numFee < 0) throw new Error('اكتب سعر توصيل صحيح (0 أو أكبر)');

    const res = await fetch(`${API_BASE}/api/Delivery`, {
      method: 'PUT',
      headers: withAdminAuth({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        id,
        areaSpace: cleanName,
        price: roundMoney(numFee),
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(arabicApiError(errText, 'فشل تحديث سعر المركز في السيرفر'));
    }
    const updated = await res.json().catch(() => null);
    return {
      id: updated?.id || id,
      name: String(updated?.areaSpace || cleanName).trim(),
      fee: roundMoney(updated?.price ?? numFee),
    };
  },

  async deleteDeliveryZone(id) {
    if (!isUUID(id)) return { success: false };
    const res = await fetch(`${API_BASE}/api/Delivery?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: withAdminAuth(),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(arabicApiError(errText, 'فشل حذف مركز التوصيل من السيرفر (قد يكون مرتبطاً بطلبات سابقة)'));
    }
    return { success: true };
  },

  // --------------------------------------------------------------------------
  // 6. السلة — /api/Basket
  // --------------------------------------------------------------------------
  cartToBasket(items) {
    return {
      basketItemDtos: (items || [])
        .filter((item) => isUUID(item.productId))
        .map((item) => ({
          prouctId: item.productId,
          productName: item.name,
          productDescription: [
            item.variant,
            item.roast ? `تحميص ${item.roast}` : '',
            item.grind ? `طحن: ${item.grind}` : '',
          ]
            .filter(Boolean)
            .join(' • '),
          quantity: item.qty || 1,
          price: item.price,
          coffeeVariant: item.variant === 'محوج' ? 2 : 1,
          coffeeWeight: weightToEnum(item.weight),
        })),
    };
  },

  basketToCart(data) {
    const list = Array.isArray(data?.basketItemDtos) ? data.basketItemDtos : [];
    return list
      .map((item) => {
        const weight = enumToWeight(item.coffeeWeight);
        const variant = enumToVariant(item.coffeeVariant);
        const desc = String(item.productDescription || '');
        const roastMatch = desc.match(/تحميص\s+(فاتح|وسط|غامق)/);
        const roast = roastMatch ? roastMatch[1] : 'وسط';
        const grindMatch = desc.match(/طحن:\s*([^•|\n]+)/);
        const grind = grindMatch ? grindMatch[1].trim() : DEFAULT_GRIND;
        const productId = item.prouctId;
        return {
          key: `${productId}_${variant}_${weight.name}_${roast}_${grind}`,
          productId,
          name: item.productName || 'منتج',
          variant,
          roast,
          grind,
          weight: weight.name,
          weightRatio: weight.ratio,
          price: item.price,
          qty: item.quantity || 1,
          beans: [],
        };
      })
      .filter((item) => isUUID(item.productId));
  },

  async getBasket(token) {
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/api/Basket`,
        {
          credentials: 'include',
          ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
        },
        4500
      );
      if (!res.ok) return null;
      const data = await res.json().catch(() => null);
      return this.basketToCart(data);
    } catch {
      return null;
    }
  },

  async saveBasket(items, token) {
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/api/Basket`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(this.cartToBasket(items)),
        },
        4500
      );
      if (!res.ok) return { success: false };
      return { success: true };
    } catch {
      return { success: false };
    }
  },

  async clearBasket(token) {
    try {
      await fetchWithTimeout(
        `${API_BASE}/api/Basket`,
        {
          method: 'DELETE',
          credentials: 'include',
          ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
        },
        4500
      );
    } catch {
      // ignore timeout
    }
  },

  // --------------------------------------------------------------------------
  // 7. تسجيل / دخول الزبائن — /api/Authentication
  // --------------------------------------------------------------------------
  async customerLogin(email, password) {
    const cleanEmail = (email || '').trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) throw new Error('اكتب بريد إلكتروني حقيقي.');
    const res = await fetch(`${API_BASE}/api/Authentication/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password }),
    });
    if (!res.ok) {
      const msg = await res.text().catch(() => '');
      throw new Error(arabicApiError(msg, 'البريد أو كلمة السر غير صحيحة.'));
    }
    const user = await res.json();
    if (!user?.token) throw new Error('فشل تسجيل الدخول: لم يتم استلام التوكن');
    const claims = decodeJwtPayload(user.token);
    const claimPhone =
      claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/mobilephone'] ||
      claims.phone_number ||
      '';
    const claimName =
      claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
      claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname'] ||
      claims.unique_name ||
      claims.name ||
      claims.given_name ||
      '';
    const resolvedName = [
      user.displayName,
      user.disPlayName,
      user.fullName,
      user.name,
      user.userName,
      claimName,
    ]
      .map((v) => String(v || '').trim())
      .find((v) => !isPlaceholderCustomerName(v));
    const session = {
      token: user.token,
      id: user.id,
      name: resolvedName || cleanEmail.split('@')[0] || 'عميل',
      email: cleanEmail,
      phone: claimPhone,
      role: user.role,
    };
    setStored('bnabd_current_user', session);
    return session;
  },

  async customerRegister(name, email, phone, password) {
    const cleanEmail = (email || '').trim();
    const cleanName = (name || '').trim();
    if (!cleanName) throw new Error('اكتب الاسم.');
    if (!EMAIL_PATTERN.test(cleanEmail)) throw new Error('اكتب بريد إلكتروني حقيقي.');
    if (!PASSWORD_PATTERN.test(password || '')) throw new Error(PASSWORD_HINT);
    const res = await fetch(`${API_BASE}/api/Authentication/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        disPlayName: cleanName,
        email: cleanEmail,
        phoneNumber: phone,
        password,
      }),
    });
    const text = await res.text().catch(() => '');
    if (!res.ok) throw new Error(arabicApiError(text, 'تعذر إنشاء الحساب.'));
    let message = 'تم إنشاء الحساب. راجع بريدك لتفعيله ثم سجّل الدخول.';
    try {
      const data = JSON.parse(text);
      if (data?.message) message = data.message;
    } catch {
      if (text.trim()) message = text.trim();
    }
    return { message, email: cleanEmail };
  },

  async forgotPassword(email) {
    const cleanEmail = (email || '').trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) throw new Error('اكتب بريد إلكتروني حقيقي.');

    const res = await fetch(`${API_BASE}/api/Authentication/ForgotPassword`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail }),
    });

    const text = await res.text().catch(() => '');
    if (!res.ok) {
      throw new Error(arabicApiError(text, 'تعذر إرسال رابط استعادة كلمة المرور.'));
    }

    let message = 'إذا كان البريد الإلكتروني مسجلًا، فستصلك رسالة لإعادة تعيين كلمة المرور.';
    let resetToken = '';
    try {
      const data = JSON.parse(text);
      if (data?.message) message = data.message;
      resetToken = String(data?.token || data?.resetToken || '').trim();
    } catch {
      if (text.trim()) message = text.trim();
    }
    return { message, email: cleanEmail, token: resetToken };
  },

  async resetPassword(email, token, newPassword) {
    const cleanEmail = (email || '').trim();
    const cleanToken = String(token || '').trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) throw new Error('اكتب بريد إلكتروني حقيقي.');
    if (!cleanToken) throw new Error('أدخل رمز التحقق (Token) المرسل إلى بريدك الإلكتروني.');
    if (!PASSWORD_PATTERN.test(newPassword || '')) throw new Error(PASSWORD_HINT);

    const res = await fetch(`${API_BASE}/api/Authentication/ResetPassword`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: cleanEmail,
        token: cleanToken,
        newPassword,
      }),
    });

    const text = await res.text().catch(() => '');
    if (!res.ok) {
      throw new Error(arabicApiError(text, 'تعذر تغيير كلمة المرور. تأكد من صحة الرمز أو اطلب رابطاً جديداً.'));
    }

    let message = 'تم تغيير كلمة المرور بنجاح! يمكنك تسجيل الدخول الآن.';
    try {
      const data = JSON.parse(text);
      if (data?.message) message = data.message;
    } catch {
      if (text.trim()) message = text.trim();
    }
    return { message, email: cleanEmail };
  },

  // --------------------------------------------------------------------------
  // 8. دخول الإدارة — نفس مسار الدخول، واللوحة تتفتح فقط لو الدور Admin
  // --------------------------------------------------------------------------
  async adminLogin(email, password) {
    const cleanEmail = (email || '').trim();
    if (!EMAIL_PATTERN.test(cleanEmail) || !password) {
      throw new Error('اكتب البريد الإلكتروني وكلمة السر.');
    }

    const res = await fetch(`${API_BASE}/api/Authentication/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(arabicApiError(errText, 'بيانات الدخول غير صحيحة'));
    }

    const user = await res.json();
    if (!user?.token) throw new Error('فشل تسجيل الدخول: لم يتم استلام التوكن');
    if (!isAdminRole(user.role)) throw new Error('الحساب ده مش حساب إدارة.');

    localStorage.setItem('bnabd_admin_token', user.token);
    localStorage.setItem('bnabd_admin_role', user.role || '');
    localStorage.setItem('bnabd_admin_user', JSON.stringify(user));
    return { success: true, token: user.token, user, role: user.role };
  },

  // --------------------------------------------------------------------------
  // 8. استفسارات الزوار — localStorage فقط
  // --------------------------------------------------------------------------
  async sendInquiry(inquiry) {
    const list = getStored('bnabd_inquiries', []);
    const item = { id: 'Q' + Date.now().toString(36), t: Date.now(), ...inquiry };
    list.unshift(item);
    setStored('bnabd_inquiries', list);
    return item;
  },
};
