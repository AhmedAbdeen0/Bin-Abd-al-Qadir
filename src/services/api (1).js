/**
 * ============================================================================
 * Ben Abdelqader Coffee - API Service Layer
 * ============================================================================
 * كل البيانات من الباك إند الحقيقي فقط — لا يوجد بيانات ثابتة أو Mock
 * ============================================================================
 */

const API_BASE = import.meta.env.VITE_API_URL || '';

// وزن القهوة
export const WEIGHTS = [
  { id: 'w1', name: 'ثمن كيلو',  ratio: 0.125, grams: '125 جم' },
  { id: 'w2', name: 'ربع كيلو',  ratio: 0.25,  grams: '250 جم' },
  { id: 'w3', name: 'نصف كيلو',  ratio: 0.5,   grams: '500 جم' },
  { id: 'w4', name: 'كيلو',      ratio: 1.0,   grams: '1000 جم' },
];

export const ROAST_LEVELS = ['فاتح', 'وسط', 'غامق'];

// مشروبات المحل (ثابتة لأنها غير مرتبطة بالباك إند)
export const IN_STORE_DRINKS = [
  { name: 'قهوة تركي',     price: 20 },
  { name: 'قهوة فرنساوي',  price: 25 },
  { name: 'إسبريسو سينجل', price: 25 },
  { name: 'إسبريسو دبل',   price: 40 },
  { name: 'كابتشينو',      price: 25 },
];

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
export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
export const PASSWORD_HINT = '8 حروف على الأقل، وفيها حرف كبير وحرف صغير ورقم ورمز مثل P@ssw0rd';

export const toCategoryId = (title = '') =>
  String(title)
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\u0621-\u064Aa-zA-Z0-9_-]/g, '');

export const formatOrderCode = (id = '') => {
  const s = String(id || '');
  return isUUID(s) ? `#${s.slice(0, 8).toUpperCase()}` : s;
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
  const gov = sepIdx >= 0 ? fullAddr.slice(0, sepIdx).trim() : fullAddr;
  const addr = sepIdx >= 0 ? fullAddr.slice(sepIdx + 3).trim() : '';

  const explicitCustomerName = [
    o.customerName,
    o.disPlayName,
    o.displayName,
    o.fullName,
    o.clientName,
    o.userName,
    o.username,
    o.buyerName,
    o.user?.displayName,
    o.user?.disPlayName,
    o.user?.fullName,
    o.user?.name,
    o.user?.userName,
    o.name,
  ]
    .map((v) => String(v || '').trim())
    .find((v) => !isPlaceholderCustomerName(v)) || '';

  const email = String(o.email || o.buyerEmail || o.user?.email || '').trim();
  const emailPrefix = extractEmailPrefix(email);

  const rawDate = o.orderDate || o.createdAt || o.createdDate || o.date;
  const parsedTs = rawDate ? Date.parse(rawDate) : NaN;

  const mapped = {
    id: o.id,
    displayId: `طلب #${idx + 1}`,
    name: explicitCustomerName || emailPrefix || 'عميل',
    _explicitCustomerName: explicitCustomerName,
    _emailPrefix: emailPrefix,
    phone: o.phoneNumber,
    email,
    acct: o.phoneNumber,
    addr,
    gov,
    note: o.productDescription,
    total: o.total,
    status:
      o.orderStatus === 'Pending' ? 'جديد'
      : o.orderStatus === 'PaymentRecevied' ? 'مقبول'
      : o.orderStatus === 'PaymentFailed' ? 'مرفوض'
      : ['Done', 'Delivered', 'Completed', 4, '4'].includes(o.orderStatus) ? 'تم التسليم'
      : o.orderStatus,
    rawStatus: o.orderStatus,
    items: (o.orderItemDtos || []).map((i) => ({
      productId: i.prouctId || i.productId || i.product?.id || '',
      explicitProductName: String(i.product?.name || i.itemName || i.productTitle || i.title || '').trim(),
      rawName: String(i.productName || '').trim(),
      name: String(i.productName || '').trim(),
      price: i.price,
      qty: i.quantity,
      variant: enumToVariant(i.coffeeVariant) || (i.coffeeVariant || ''),
      weight: enumToWeight(i.coffeeWeight).name,
    })),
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
          img:        p.pictureUrl || '',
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

      // Attach image
      if (product.file instanceof Blob) {
        formData.append('PictureUrl', product.file, product.file.name || 'product.jpg');
      } else if (typeof product.img === 'string' && product.img.startsWith('data:')) {
        const blob = dataUrlToBlob(product.img);
        formData.append('PictureUrl', blob || dataUrlToBlob('data:image/png;base64,' + DUMMY_PNG_BASE64), 'product.jpg');
      } else {
        formData.append('PictureUrl', dataUrlToBlob('data:image/png;base64,' + DUMMY_PNG_BASE64), 'product.png');
      }

      const res = await fetch(`${API_BASE}/api/Product`, {
        method: editing ? 'PATCH' : 'POST',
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
      return orders.map((o, idx) => mapOrderDto(o, idx));
    } catch {
      return null;
    }
  },

  async getCustomerOrders(phone) {
    try {
      const user = getStored('bnabd_current_user', null);
      if (user?.token) {
        const res = await fetchWithRetry(`${API_BASE}/api/Order/UserOrders`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        if (!res) return null;
        if (res.ok) {
          const list = await res.json();
          if (Array.isArray(list)) {
            return list.map((o, idx) => mapOrderDto(o, idx));
          }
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
      const token = user?.token;

      if (!token) {
        throw new Error('يجب تسجيل الدخول أولاً لإتمام الطلب.');
      }

      // الباك إند ينشئ الطلب من السلة المسجلة في /api/Basket باستخدام التوكن
      const items = orderData.items || [];
      if (items.length > 0) {
        const basketSynced = await this.saveBasket(items, token);
        if (!basketSynced?.success) {
          throw new Error('تعذر مزامنة السلة مع السيرفر قبل إرسال الطلب.');
        }
      }

      const payload = {
        phoneNumber: orderData.phone,
        address:     `${orderData.gov ? orderData.gov + ' - ' : ''}${orderData.addr || ''}`,
        description: orderData.note || '',
      };

      const res = await fetch(`${API_BASE}/api/Order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(arabicApiError(errText, 'فشل إرسال الطلب'));
      }
      const numericCode = String(Date.now()).slice(-6);
      return { id: numericCode, displayId: `طلب #${numericCode}`, t: Date.now(), status: 'جديد', ...orderData };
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
    const id  = cover.id || 'cov_' + Date.now().toString(36);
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
  // 6. السلة — /api/Basket
  // --------------------------------------------------------------------------
  cartToBasket(items) {
    return {
      basketItemDtos: (items || [])
        .filter((item) => isUUID(item.productId))
        .map((item) => ({
          prouctId: item.productId,
          productName: item.name,
          productDescription: [item.variant, item.roast ? `تحميص ${item.roast}` : ''].filter(Boolean).join(' • '),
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
        const productId = item.prouctId;
        return {
          key: `${productId}_${variant}_${weight.name}_${roast}`,
          productId,
          name: item.productName || 'منتج',
          variant,
          roast,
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
    if (!token) return null;
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/api/Basket`,
        { headers: { Authorization: `Bearer ${token}` } },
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
    if (!token) return { success: false };
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/api/Basket`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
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
    if (!token) return;
    try {
      await fetchWithTimeout(
        `${API_BASE}/api/Basket`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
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
