import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  api,
  WEIGHTS,
  ROAST_LEVELS,
  GRIND_TYPES,
  DEFAULT_GRIND,
  DELIVERY_ZONES,
  FREE_SHIPPING_THRESHOLD,
  getEffectiveFreeShippingThreshold,
  IN_STORE_DRINKS,
  formatOrderCode,
  enrichOrdersWithProducts,
} from '../services/api';
import confetti from 'canvas-confetti';

const StoreContext = createContext(null);

const playNewOrderChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [587.33, 880]; // D5 -> A5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
    setTimeout(() => ctx.close().catch(() => {}), 800);
  } catch {
    // ignore autoplay restriction
  }
};

export const StoreProvider = ({ children }) => {
  // Theme
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('bnabd_theme') || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('bnabd_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Products, Beans, Covers, Categories
  const [products, setProducts] = useState([]);
  const [beans, setBeans] = useState([]);
  const [covers, setCovers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inStoreDrinks, setInStoreDrinks] = useState(() =>
    IN_STORE_DRINKS.map((d, i) => ({ id: `drk_def_${i}`, ...d }))
  );
  const [shippingSettings, setShippingSettings] = useState(() => api.getShippingSettingsSync());
  const freeShippingThreshold = getEffectiveFreeShippingThreshold(shippingSettings);
  const deliveryZones = shippingSettings.deliveryZones;
  const [isLoading, setIsLoading] = useState(true);

  // Customer Auth
  const [customer, setCustomer] = useState(() => {
    try {
      const saved = localStorage.getItem('bnabd_customer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Cart
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('bnabd_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const basketReady = useRef(false);
  const basketAvailable = useRef(false);
  const skipBasketSync = useRef(false);

  useEffect(() => {
    localStorage.setItem('bnabd_cart', JSON.stringify(cart));
    if (!customer?.token || !basketReady.current || !basketAvailable.current) return;
    if (skipBasketSync.current) {
      skipBasketSync.current = false;
      return;
    }
    api.saveBasket(cart, customer.token);
  }, [cart, customer?.token]);

  const [myOrders, setMyOrders] = useState([]);

  // Admin Auth & Orders
  const [isAdmin, setIsAdmin] = useState(() => {
    const token = localStorage.getItem('bnabd_admin_token');
    const role = localStorage.getItem('bnabd_admin_role') || '';
    return !!(token && /admin/i.test(role));
  });
  const [orders, setOrders] = useState([]);
  const [lastOrdersSync, setLastOrdersSync] = useState(null);
  const knownOrderIdsRef = useRef(new Set());
  const ordersInitializedRef = useRef(false);

  const [savedAddressMap, setSavedAddressMap] = useState(() => {
    try {
      const raw = localStorage.getItem('bnabd_saved_address');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const savedAddress = useMemo(() => {
    if (!savedAddressMap) return null;
    const owner = (savedAddressMap.ownerEmail || '').toLowerCase();
    const current = (customer?.email || '').toLowerCase();
    if (owner && current && owner !== current) return null;
    return savedAddressMap;
  }, [savedAddressMap, customer?.email]);

  const favOwnerKey = (customer?.email || 'guest').toLowerCase();
  const [favoritesMap, setFavoritesMap] = useState(() => {
    try {
      const raw = localStorage.getItem('bnabd_favorites_map');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const favorites = useMemo(() => {
    const list = favoritesMap?.[favOwnerKey];
    return Array.isArray(list) ? list : [];
  }, [favoritesMap, favOwnerKey]);

  const toggleFavorite = useCallback((productId, productName = '') => {
    if (!productId) return;
    setFavoritesMap((prev) => {
      const current = Array.isArray(prev?.[favOwnerKey]) ? prev[favOwnerKey] : [];
      const exists = current.includes(productId);
      const nextList = exists
        ? current.filter((id) => id !== productId)
        : [...current, productId];
      const nextMap = { ...(prev || {}), [favOwnerKey]: nextList };
      try {
        localStorage.setItem('bnabd_favorites_map', JSON.stringify(nextMap));
      } catch {
        // ignore storage failure
      }
      showToast(
        exists
          ? `تمت إزالة "${productName || 'المنتج'}" من المفضلة`
          : `تمت إضافة "${productName || 'المنتج'}" إلى المفضلة`
      );
      return nextMap;
    });
  }, [favOwnerKey]);

  const isFavorite = useCallback(
    (productId) => favorites.includes(productId),
    [favorites]
  );

  const resolvedOrders = useMemo(
    () => enrichOrdersWithProducts(orders, products),
    [orders, products]
  );

  const resolvedMyOrders = useMemo(
    () => enrichOrdersWithProducts(myOrders, products),
    [myOrders, products]
  );

  // Search & Navigation
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Drawers and Modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [resetPrefill, setResetPrefill] = useState(() => {
    if (typeof window === 'undefined') return { email: '', token: '' };
    const params = new URLSearchParams(window.location.search);
    const isResetRoute =
      /^\/reset-?password\/?$/i.test(window.location.pathname) ||
      ((params.has('token') || params.has('code')) && (params.has('email') || params.has('reset')));
    if (!isResetRoute) return { email: '', token: '' };
    return {
      email: params.get('email') || '',
      token: params.get('token') || params.get('code') || '',
    };
  });
  const [isAuthOpen, setIsAuthOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    const isResetRoute =
      /^\/reset-?password\/?$/i.test(window.location.pathname) ||
      ((params.has('token') || params.has('code')) && (params.has('email') || params.has('reset')));
    if (isResetRoute) return true;
    if (customer || isAdmin) return false;
    return (
      /^\/login\/?$/i.test(window.location.pathname) ||
      params.has('login') ||
      params.has('confirmed')
    );
  });
  const [authDefaultMode, setAuthDefaultMode] = useState(() => {
    if (typeof window === 'undefined') return 'register';
    const params = new URLSearchParams(window.location.search);
    const isResetRoute =
      /^\/reset-?password\/?$/i.test(window.location.pathname) ||
      ((params.has('token') || params.has('code')) && (params.has('email') || params.has('reset')));
    if (isResetRoute) return 'reset';
    return /^\/login\/?$/i.test(window.location.pathname) || params.has('login') || params.has('confirmed')
      ? 'login'
      : 'register';
  });
  const [authNotice, setAuthNotice] = useState(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    const isResetRoute =
      /^\/reset-?password\/?$/i.test(window.location.pathname) ||
      ((params.has('token') || params.has('code')) && (params.has('email') || params.has('reset')));
    if (isResetRoute) return 'أدخل كلمة المرور الجديدة لتأكيد إعادة التعيين.';
    if (params.has('confirmed')) return 'تم تأكيد بريدك الإلكتروني بنجاح! سجّل دخولك الآن.';
    return '';
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const isResetRoute =
      /^\/reset-?password\/?$/i.test(window.location.pathname) ||
      ((params.has('token') || params.has('code')) && (params.has('email') || params.has('reset')));
    if (
      isResetRoute ||
      /^\/login\/?$/i.test(window.location.pathname) ||
      params.has('login') ||
      params.has('confirmed')
    ) {
      window.history.replaceState({}, '', '/');
    }
  }, []);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const handledProductLinkRef = useRef(false);

  // Toasts
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // Initial load
  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const [fetchedProducts, fetchedBeans, fetchedCovers, fetchedCategories, fetchedDrinks, fetchedShipping] = await Promise.all([
        api.getProducts(),
        api.getBeans(),
        api.getCovers(),
        api.getCategories(),
        api.getInStoreDrinks(),
        api.getShippingSettings(),
      ]);
      setProducts(fetchedProducts);
      setBeans(fetchedBeans);
      setCovers(fetchedCovers);
      setCategories(Array.isArray(fetchedCategories) ? fetchedCategories : []);
      setInStoreDrinks(Array.isArray(fetchedDrinks) ? fetchedDrinks : []);
      if (fetchedShipping) setShippingSettings(fetchedShipping);

      if (!handledProductLinkRef.current && typeof window !== 'undefined' && Array.isArray(fetchedProducts)) {
        const params = new URLSearchParams(window.location.search);
        const sharedId = params.get('product');
        if (sharedId) {
          handledProductLinkRef.current = true;
          const matched = fetchedProducts.find(
            (p) => String(p.id).toLowerCase() === String(sharedId).trim().toLowerCase()
          );
          if (matched) {
            setQuickViewProduct(matched);
          }
          window.history.replaceState({}, '', '/');
        }
      }
    } catch (e) {
      console.error('Error loading store data:', e);
      showToast('تعذر تحميل بعض البيانات', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Sync Customer Orders when customer logs in
  const loadCustomerOrders = async () => {
    if (!customer?.token) return;
    try {
      const customerOrders = await api.getCustomerOrders(customer.phone || customer.email);
      if (Array.isArray(customerOrders)) {
        setMyOrders(customerOrders);
      }
    } catch {
      // keep existing orders on transient network error
    }
  };

  useEffect(() => {
    if (customer?.token) {
      loadCustomerOrders();
    } else {
      setMyOrders([]);
    }
  }, [customer]);

  useEffect(() => {
    let cancelled = false;
    basketReady.current = false;
    basketAvailable.current = false;
    if (!customer?.token) return undefined;

    const hydrateBasket = async () => {
      try {
        const remote = await api.getBasket(customer.token);
        if (cancelled) return;
        if (Array.isArray(remote)) {
          basketAvailable.current = true;
          let local = [];
          try {
            local = JSON.parse(localStorage.getItem('bnabd_cart') || '[]');
          } catch {
            local = [];
          }
          if (Array.isArray(local) && local.length > 0) {
            // Merge guest cart items with any existing server basket items
            const merged = [...local];
            remote.forEach((rItem) => {
              if (!merged.some((lItem) => lItem.key === rItem.key)) {
                merged.push(rItem);
              }
            });
            if (merged.length !== local.length) {
              skipBasketSync.current = true;
              setCart(merged);
            }
            await api.saveBasket(merged, customer.token);
          } else if (remote.length) {
            skipBasketSync.current = true;
            setCart(remote);
          }
        }
      } catch (e) {
        console.error('getBasket error:', e);
      } finally {
        if (!cancelled) basketReady.current = true;
      }
    };

    hydrateBasket();
    return () => {
      cancelled = true;
    };
  }, [customer?.token]);

  // Sync Admin Orders
  const loadAdminOrders = useCallback(async ({ notifyOnNew = false } = {}) => {
    try {
      const allOrders = await api.getOrders();
      if (Array.isArray(allOrders)) {
        if (notifyOnNew && ordersInitializedRef.current) {
          const newArrivals = allOrders.filter(
            (o) => o?.id && !knownOrderIdsRef.current.has(o.id)
          );
          if (newArrivals.length > 0) {
            playNewOrderChime();
            showToast(
              newArrivals.length === 1
                ? 'وصل طلب جديد الآن!'
                : `وصل ${newArrivals.length} طلبات جديدة الآن!`,
              'info'
            );
          }
        }
        knownOrderIdsRef.current = new Set(allOrders.map((o) => o?.id).filter(Boolean));
        ordersInitializedRef.current = true;
        setOrders(allOrders);
        setLastOrdersSync(Date.now());
      }
    } catch (e) {
      console.error('Error loading admin orders:', e);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      knownOrderIdsRef.current = new Set();
      ordersInitializedRef.current = false;
      return undefined;
    }
    loadAdminOrders({ notifyOnNew: false });

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadAdminOrders({ notifyOnNew: true });
      }
    }, 45000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadAdminOrders({ notifyOnNew: true });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isAdmin, loadAdminOrders]);

  // --------------------------------------------------------------------------
  // Cart Actions
  // --------------------------------------------------------------------------
  const addToCart = (
    product,
    selectedVariant,
    selectedWeight,
    roastLevel = 'وسط',
    grindType = DEFAULT_GRIND
  ) => {
    const variantName = selectedVariant?.name || '';
    const weightName = selectedWeight.name;
    const roast = roastLevel || 'وسط';
    const grind = grindType || DEFAULT_GRIND;
    const key = `${product.id}_${variantName}_${weightName}_${roast}_${grind}`;
    const unitPrice = Math.round((selectedVariant?.price || 0) * selectedWeight.ratio);

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          category: product.cat,
          img: product.img || '',
          variant: variantName,
          roast,
          grind,
          weight: weightName,
          weightRatio: selectedWeight.ratio,
          price: unitPrice,
          qty: 1,
          beans: product.beans || [],
        },
      ];
    });

    showToast(`تمت إضافة "${product.name}" (تحميص ${roast} • ${grind}) إلى السلة`);
    return true;
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.key === key) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setCart([]);
  };

  const reorderFromOrder = (order) => {
    if (!order?.items || order.items.length === 0) return false;
    let addedCount = 0;

    setCart((prev) => {
      const next = [...prev];
      order.items.forEach((orderItem) => {
        if (typeof orderItem === 'string') return;
        const matchedProduct =
          products.find((p) => p.id && orderItem.productId && p.id === orderItem.productId) ||
          products.find((p) => p.name?.trim().toLowerCase() === String(orderItem.name || '').trim().toLowerCase());
        if (!matchedProduct || matchedProduct.available === false) return;

        const variants = matchedProduct.variants?.length
          ? matchedProduct.variants
          : [{ name: '', price: matchedProduct.price || 0 }];
        const matchedVariant =
          variants.find((v) => v.name === orderItem.variant) || variants[0];
        const matchedWeight =
          WEIGHTS.find((w) => w.name === orderItem.weight) || WEIGHTS[0];

        const variantName = matchedVariant?.name || '';
        const weightName = matchedWeight.name;
        const roast = orderItem.roast || 'وسط';
        const grind = orderItem.grind || DEFAULT_GRIND;
        const key = `${matchedProduct.id}_${variantName}_${weightName}_${roast}_${grind}`;
        const unitPrice = Math.round((matchedVariant?.price || 0) * matchedWeight.ratio);
        const qtyToAdd = Math.max(1, Number(orderItem.qty) || 1);
        if (unitPrice <= 0) return;

        addedCount += 1;
        const existingIdx = next.findIndex((i) => i.key === key);
        if (existingIdx >= 0) {
          next[existingIdx] = { ...next[existingIdx], qty: next[existingIdx].qty + qtyToAdd };
        } else {
          next.push({
            key,
            productId: matchedProduct.id,
            name: matchedProduct.name,
            category: matchedProduct.cat,
            img: matchedProduct.img || '',
            variant: variantName,
            roast,
            grind,
            weight: weightName,
            weightRatio: matchedWeight.ratio,
            price: unitPrice,
            qty: qtyToAdd,
            beans: matchedProduct.beans || [],
          });
        }
      });
      return next;
    });

    if (addedCount > 0) {
      setIsMyOrdersOpen(false);
      setIsCartOpen(true);
      showToast('تمت إضافة أصناف الطلب إلى السلة');
      return true;
    }
    showToast('تعذر إعادة إضافة الأصناف لأنها غير متوفرة حالياً', 'error');
    return false;
  };

  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }, [cart]);

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }, [cart]);

  // --------------------------------------------------------------------------
  // Customer Auth Actions — لو الباك إند قال role=admin يفتح لوحة الإدارة
  // --------------------------------------------------------------------------
  const loginCustomer = async (email, password) => {
    const user = await api.customerLogin(email, password);

    // لو الحساب أدمن — افتح لوحة الإدارة تلقائي
    if (user.role && user.role.toLowerCase() === 'admin') {
      setIsAdmin(true);
      localStorage.setItem('bnabd_admin_token', user.token);
      localStorage.setItem('bnabd_admin_role', user.role);
      localStorage.setItem('bnabd_admin_user', JSON.stringify(user));
      setIsAdminOpen(true);
      loadAdminOrders();
      showToast(`مرحباً بك في لوحة الإدارة!`);
      return user;
    }

    // زبون عادي
    setCustomer(user);
    localStorage.setItem('bnabd_customer', JSON.stringify(user));
    showToast(`أهلاً بك مجدداً يا ${user.name}!`);
    if (pendingCheckoutAfterAuth) {
      setPendingCheckoutAfterAuth(false);
      setIsCheckoutOpen(true);
    }
    return user;
  };

  const registerCustomer = async (name, email, phone, password) => {
    const result = await api.customerRegister(name, email, phone, password);
    showToast(result.message);
    return result;
  };

  const forgotPassword = async (email) => {
    const result = await api.forgotPassword(email);
    showToast(result.message);
    return result;
  };

  const resetPassword = async (email, token, newPassword) => {
    const result = await api.resetPassword(email, token, newPassword);
    showToast(result.message);
    return result;
  };

  const logoutCustomer = () => {
    setCustomer(null);
    localStorage.removeItem('bnabd_customer');
    setCart([]);
    showToast('تم تسجيل الخروج بنجاح');
  };

  // --------------------------------------------------------------------------
  // Admin Auth & Operations - التحقق من خلال توكن الباك إند الحقيقي
  // --------------------------------------------------------------------------
  const adminLogin = async (email, password) => {
    const res = await api.adminLogin(email, password);
    setIsAdmin(true);
    localStorage.setItem('bnabd_admin_token', res.token);
    localStorage.setItem('bnabd_admin_role', res.role || '');
    localStorage.setItem('bnabd_admin_user', JSON.stringify(res.user || res));
    loadAdminOrders();
    showToast(`مرحباً بك في لوحة الإدارة!`);
    return res;
  };

  const adminLogout = () => {
    setIsAdmin(false);
    localStorage.removeItem('bnabd_admin_token');
    localStorage.removeItem('bnabd_admin_role');
    localStorage.removeItem('bnabd_admin_user');
    localStorage.removeItem('bnabd_current_user');
    localStorage.removeItem('bnabd_is_admin');
    setIsAdminOpen(false);
    showToast('تم الخروج من لوحة الإدارة');
  };

  const updateOrderStatus = async (id, patch) => {
    const updated = await api.updateOrderStatus(id, patch);
    const target = orders.find((o) => o.id === id);
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...updated } : o)));
    setMyOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...updated } : o)));
    showToast(`تم تحديث ${target?.displayId || formatOrderCode(id)}`);
    return updated;
  };

  const saveProduct = async (productData) => {
    const saved = await api.saveProduct(productData);
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
    showToast(`تم حفظ المنتج "${saved.name}" بنجاح`);
    return saved;
  };

  const deleteProduct = async (id) => {
    await api.deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('تم حذف المنتج');
  };

  const saveBean = async (bean) => {
    const saved = await api.saveBean(bean);
    setBeans((prev) => {
      const idx = prev.findIndex((b) => b.id === saved.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
    showToast(`تمت إضافة نوع البن "${saved.name}"`);
    return saved;
  };

  const deleteBean = async (id) => {
    await api.deleteBean(id);
    setBeans((prev) => prev.filter((b) => b.id !== id));
    showToast('تم حذف نوع البن');
  };

  const saveCover = async (cover) => {
    const saved = await api.saveCover(cover);
    setCovers((prev) => {
      const idx = prev.findIndex((c) => c.id === saved.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
    showToast('تم حفظ صورة الغلاف');
    return saved;
  };

  const deleteCover = async (id) => {
    await api.deleteCover(id);
    setCovers((prev) => prev.filter((c) => c.id !== id));
    showToast('تم حذف صورة الغلاف');
  };

  const saveCategory = async (cat) => {
    const saved = await api.saveCategory(cat);
    const title = saved?.name || cat.name || cat.title;
    if (saved?.id) {
      setCategories((prev) => [...prev, { id: saved.id, name: title, title, desc: '' }]);
    } else {
      const freshCats = await api.getCategories();
      if (Array.isArray(freshCats) && freshCats.length > 0) {
        setCategories(freshCats);
      } else {
        setCategories((prev) => [...prev, { id: Date.now(), name: title, title, desc: '' }]);
      }
    }
    showToast(`تمت إضافة الفئة "${title}"`);
    return saved;
  };

  const deleteCategory = async (id) => {
    await api.deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    showToast('تم حذف الفئة');
  };

  const saveInStoreDrink = async (drink) => {
    const saved = await api.saveInStoreDrink(drink);
    setInStoreDrinks((prev) => {
      const idx = prev.findIndex((d) => d.id === saved.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [...prev, saved];
    });
    showToast(`تم حفظ مشروب "${saved.name}"`);
    return saved;
  };

  const deleteInStoreDrink = async (id) => {
    await api.deleteInStoreDrink(id);
    setInStoreDrinks((prev) => prev.filter((d) => d.id !== id));
    showToast('تم حذف المشروب');
  };

  const resetInStoreDrinks = async () => {
    const list = await api.resetInStoreDrinks();
    setInStoreDrinks(list);
    showToast('تمت استعادة قائمة المشروبات الافتراضية');
  };

  const saveShippingSettings = async (settings) => {
    const merged = {
      ...shippingSettings,
      ...settings,
    };
    const saved = await api.saveShippingSettings(merged);
    setShippingSettings(saved);
    showToast('تم حفظ إعدادات التوصيل بنجاح');
    return saved;
  };

  const resetShippingSettings = async () => {
    const defaults = await api.resetShippingSettings();
    setShippingSettings(defaults);
    showToast(`تمت استعادة حد التوصيل المجاني الافتراضي (${FREE_SHIPPING_THRESHOLD} ج.م)`);
    return defaults;
  };

  const applyZonesToSettings = async (zones) => {
    const current = api.getShippingSettingsSync();
    const saved = await api.saveShippingSettings({
      freeShippingEnabled: current.freeShippingEnabled,
      freeShippingThreshold: current.freeShippingThreshold,
      deliveryZones: zones,
    });
    setShippingSettings(saved);
    return saved.deliveryZones;
  };

  const refreshDeliveryZones = async () => {
    const remote = await api.getDeliveryZones();
    if (!remote.ok) return null;
    return await applyZonesToSettings(remote.zones);
  };

  const addDeliveryZone = async ({ name, fee }) => {
    const created = await api.createDeliveryZone({ name, fee });
    const remote = await api.getDeliveryZones();
    if (remote.ok) {
      await applyZonesToSettings(remote.zones);
    } else {
      const current = Array.isArray(deliveryZones) ? deliveryZones : [];
      await applyZonesToSettings([...current, created]);
    }
    showToast(`تمت إضافة "${created.name}" وحفظها على السيرفر`);
    return created;
  };

  const saveDeliveryZones = async (cleanedZones) => {
    const currentZones = Array.isArray(deliveryZones) ? deliveryZones : [];
    const byId = new Map(currentZones.filter((z) => z.id).map((z) => [z.id, z]));
    let changedCount = 0;

    try {
      for (const item of cleanedZones) {
        const existing = item.id ? byId.get(item.id) : null;
        if (existing) {
          if (existing.name !== item.name || Number(existing.fee) !== Number(item.fee)) {
            await api.updateDeliveryZone(item);
            changedCount++;
          }
        } else {
          await api.createDeliveryZone(item);
          changedCount++;
        }
      }
    } finally {
      const remote = await api.getDeliveryZones();
      if (remote.ok) {
        await applyZonesToSettings(remote.zones);
      }
    }

    showToast(changedCount > 0 ? 'تم حفظ أسعار المراكز على السيرفر' : 'لا توجد تعديلات لحفظها');
  };

  const deleteDeliveryZone = async (zone) => {
    if (zone?.id) {
      await api.deleteDeliveryZone(zone.id);
    }
    const remote = await api.getDeliveryZones();
    if (remote.ok) {
      await applyZonesToSettings(remote.zones);
    } else {
      const current = Array.isArray(deliveryZones) ? deliveryZones : [];
      await applyZonesToSettings(
        current.filter((z) => (zone?.id ? z.id !== zone.id : z.name !== zone?.name))
      );
    }
    showToast(`تم حذف "${zone?.name || 'المركز'}"`);
  };

  const seedDefaultDeliveryZones = async () => {
    const currentNames = new Set((deliveryZones || []).map((z) => String(z.name || '').trim().toLowerCase()));
    const missing = DELIVERY_ZONES.filter((z) => !currentNames.has(z.name.trim().toLowerCase()));
    if (missing.length === 0) {
      showToast('جميع المراكز الافتراضية موجودة بالفعل');
      return deliveryZones;
    }

    try {
      for (const z of missing) {
        await api.createDeliveryZone(z);
      }
    } finally {
      const remote = await api.getDeliveryZones();
      if (remote.ok) {
        await applyZonesToSettings(remote.zones);
      }
    }

    showToast(`تمت إضافة ${missing.length} مركز افتراضي على السيرفر`);
  };

  // Submit Order (from Customer checkout)
  const placeOrder = async (orderPayload) => {
    const prepSummary = cart
      .filter((item) => item.roast || item.grind)
      .map((item) => {
        const specs = [
          item.roast ? `تحميص ${item.roast}` : '',
          item.grind ? `طحن ${item.grind}` : '',
        ]
          .filter(Boolean)
          .join(' • ');
        return `${item.name}${item.variant ? ` (${item.variant})` : ''} [${item.weight}]: ${specs}`;
      })
      .join(' | ');
    const shippingFee = Number(orderPayload.shippingFee) || 0;
    const shippingSummary = shippingFee > 0
      ? `التوصيل (${orderPayload.gov}): ${shippingFee} ج.م`
      : orderPayload.gov
        ? `التوصيل (${orderPayload.gov}): مجاني`
        : '';
    const combinedNote = [
      orderPayload.note?.trim(),
      shippingSummary,
      prepSummary ? `التحضير: ${prepSummary}` : '',
    ]
      .filter(Boolean)
      .join(' — ');

    const newOrder = await api.createOrder({
      ...orderPayload,
      note: combinedNote,
      acct: customer?.phone || orderPayload.phone,
      items: cart,
      subtotal: cartTotal,
      shippingFee,
      hasShippingInfo: Boolean(shippingSummary),
      total: cartTotal + shippingFee,
    });

    // Save delivery details for future orders
    try {
      const nextSavedAddress = {
        ownerEmail: customer?.email || '',
        name: orderPayload.name,
        phone: orderPayload.phone,
        gov: orderPayload.gov,
        addr: orderPayload.addr,
        updatedAt: Date.now(),
      };
      localStorage.setItem('bnabd_saved_address', JSON.stringify(nextSavedAddress));
      setSavedAddressMap(nextSavedAddress);
    } catch {
      // ignore storage failure
    }

    clearCart();
    if (customer?.token) {
      api.clearBasket(customer.token).catch(() => {});
    }

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#db8b3a', '#2a1410', '#f5b168', '#166534'],
      });
    } catch {
      // ignore
    }

    if (customer?.token || customer?.phone) {
      loadCustomerOrders();
    }
    if (isAdmin) {
      loadAdminOrders();
    }

    return newOrder;
  };

  const value = {
    // Theme
    theme,
    toggleTheme,

    // Catalog Data
    categories,
    weights: WEIGHTS,
    roastLevels: ROAST_LEVELS,
    grindTypes: GRIND_TYPES,
    deliveryZones,
    shippingSettings,
    freeShippingThreshold,
    inStoreDrinks,
    products,
    beans,
    covers,
    isLoading,
    refreshCatalog: loadInitialData,

    // Cart
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    reorderFromOrder,
    cartCount,
    cartTotal,

    // Search
    searchQuery,
    setSearchQuery,
    isSearchOpen,
    setIsSearchOpen,

    // Drawers & Modals
    isCartOpen,
    setIsCartOpen,
    isMenuOpen,
    setIsMenuOpen,
    isCheckoutOpen,
    setIsCheckoutOpen,
    isAuthOpen,
    setIsAuthOpen,
    authDefaultMode,
    setAuthDefaultMode,
    authNotice,
    setAuthNotice,
    resetPrefill,
    setResetPrefill,
    isMyOrdersOpen,
    setIsMyOrdersOpen,
    isInquiryOpen,
    setIsInquiryOpen,
    isAdminOpen,
    setIsAdminOpen,
    pendingCheckoutAfterAuth,
    setPendingCheckoutAfterAuth,
    quickViewProduct,
    setQuickViewProduct,

    // Customer
    customer,
    savedAddress,
    favorites,
    toggleFavorite,
    isFavorite,
    myOrders: resolvedMyOrders,
    loginCustomer,
    registerCustomer,
    forgotPassword,
    resetPassword,
    logoutCustomer,
    loadCustomerOrders,

    // Admin
    isAdmin,
    adminLogin,
    adminLogout,
    orders: resolvedOrders,
    lastOrdersSync,
    loadAdminOrders,
    updateOrderStatus,
    saveProduct,
    deleteProduct,
    saveBean,
    deleteBean,
    saveCover,
    deleteCover,
    saveCategory,
    deleteCategory,
    saveInStoreDrink,
    deleteInStoreDrink,
    resetInStoreDrinks,
    saveShippingSettings,
    resetShippingSettings,
    refreshDeliveryZones,
    addDeliveryZone,
    saveDeliveryZones,
    deleteDeliveryZone,
    seedDefaultDeliveryZones,

    // Actions
    placeOrder,
    showToast,
    toasts,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
