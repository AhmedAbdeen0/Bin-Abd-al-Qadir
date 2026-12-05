import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import { api, WEIGHTS, IN_STORE_DRINKS, formatOrderCode } from '../services/api';
import confetti from 'canvas-confetti';

const StoreContext = createContext(null);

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

  // Search & Navigation
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Drawers and Modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(() => {
    if (typeof window === 'undefined' || customer || isAdmin) return false;
    const params = new URLSearchParams(window.location.search);
    return /^\/login\/?$/i.test(window.location.pathname) || params.has('login') || params.has('confirmed');
  });
  const [authDefaultMode, setAuthDefaultMode] = useState(() => {
    if (typeof window === 'undefined') return 'register';
    const params = new URLSearchParams(window.location.search);
    return /^\/login\/?$/i.test(window.location.pathname) || params.has('login') || params.has('confirmed')
      ? 'login'
      : 'register';
  });
  const [authNotice, setAuthNotice] = useState(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    if (params.has('confirmed')) return 'تم تأكيد بريدك الإلكتروني بنجاح! سجّل دخولك الآن.';
    return '';
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (/^\/login\/?$/i.test(window.location.pathname) || params.has('login') || params.has('confirmed')) {
      window.history.replaceState({}, '', '/');
    }
  }, []);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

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
      const [fetchedProducts, fetchedBeans, fetchedCovers, fetchedCategories] = await Promise.all([
        api.getProducts(),
        api.getBeans(),
        api.getCovers(),
        api.getCategories(),
      ]);
      setProducts(fetchedProducts);
      setBeans(fetchedBeans);
      setCovers(fetchedCovers);
      setCategories(Array.isArray(fetchedCategories) ? fetchedCategories : []);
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
      setMyOrders(customerOrders);
    } catch (e) {
      console.error('Error fetching customer orders:', e);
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
          if (remote.length) {
            skipBasketSync.current = true;
            setCart(remote);
          } else {
            const local = JSON.parse(localStorage.getItem('bnabd_cart') || '[]');
            if (Array.isArray(local) && local.length) {
              await api.saveBasket(local, customer.token);
            }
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
  const loadAdminOrders = async () => {
    try {
      const allOrders = await api.getOrders();
      setOrders(allOrders);
    } catch (e) {
      console.error('Error loading admin orders:', e);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminOrders();
    }
  }, [isAdmin]);

  // --------------------------------------------------------------------------
  // Cart Actions
  // --------------------------------------------------------------------------
  const addToCart = (product, selectedVariant, selectedWeight) => {
    if (!customer) {
      setAuthNotice('سجّل دخول أو أنشئ حسابك لطلب القهوة وإضافتها للسلة');
      setIsAuthOpen(true);
      return false;
    }

    const variantName = selectedVariant?.name || '';
    const weightName = selectedWeight.name;
    const key = `${product.id}_${variantName}_${weightName}`;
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
          variant: variantName,
          weight: weightName,
          weightRatio: selectedWeight.ratio,
          price: unitPrice,
          qty: 1,
          beans: product.beans || [],
        },
      ];
    });

    showToast(`تمت إضافة "${product.name}" إلى السلة ☕`);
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
    return user;
  };

  const registerCustomer = async (name, email, phone, password) => {
    const result = await api.customerRegister(name, email, phone, password);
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
    const title = saved.name || cat.name || cat.title;
    setCategories((prev) => [...prev, { id: saved.id || Date.now(), name: title, title, desc: '' }]);
    showToast(`تمت إضافة الفئة "${title}"`);
    return saved;
  };

  const deleteCategory = async (id) => {
    await api.deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    showToast('تم حذف الفئة');
  };

  // Submit Order (from Customer checkout)
  const placeOrder = async (orderPayload) => {
    const newOrder = await api.createOrder({
      ...orderPayload,
      acct: customer?.phone || orderPayload.phone,
      items: cart,
      total: cartTotal,
    });

    clearCart();
    if (customer?.token) {
      api.clearBasket(customer.token).catch(() => {});
    }
    setIsCheckoutOpen(false);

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
    inStoreDrinks: IN_STORE_DRINKS,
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
    isMyOrdersOpen,
    setIsMyOrdersOpen,
    isInquiryOpen,
    setIsInquiryOpen,
    isAdminOpen,
    setIsAdminOpen,

    // Customer
    customer,
    myOrders,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    loadCustomerOrders,

    // Admin
    isAdmin,
    adminLogin,
    adminLogout,
    orders,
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
