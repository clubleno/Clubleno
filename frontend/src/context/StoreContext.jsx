import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { INITIAL_STORE_DATA } from '../data/initialData';
import { loadStoreState, persistStoreState, clearStoreState, submitOrderToBackend } from '../services/apiAdapter';
import { generateOrderId } from '../utils/formatters';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [store, setStore] = useState(INITIAL_STORE_DATA);
  const [hydrated, setHydrated] = useState(false);

  // UI & Shopper states
  const [viewMode, setViewMode] = useState('storefront'); // 'storefront' | 'admin'
  const [adminRole, setAdminRole] = useState('super_admin');
  const [currency, setCurrency] = useState('INR');
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let active = true;
    loadStoreState(INITIAL_STORE_DATA).then((loaded) => {
      if (active) {
        setStore(loaded);
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated) {
      persistStoreState(store);
    }
  }, [store, hydrated]);

  // Sync dynamic SEO title & description live from CMS settings
  useEffect(() => {
    if (store.settings?.seoTitle) {
      document.title = store.settings.seoTitle;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && store.settings?.seoDescription) {
      metaDesc.setAttribute('content', store.settings.seoDescription);
    }
  }, [store.settings?.seoTitle, store.settings?.seoDescription]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  };

  // --- Cart & Wishlist ---
  const addToCart = (product, options = {}) => {
    const size = options.size || product.sizes?.[0] || 'M';
    const color = options.color || product.colors?.[0]?.name || 'Default';
    const quantity = options.quantity || 1;
    const customization = options.customization || null;

    const lineKey = `${product.id}__${size}__${color}__${customization?.text || ''}__${customization?.placement || ''}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.lineKey === lineKey);
      if (existing) {
        return prev.map((item) =>
          item.lineKey === lineKey ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          lineKey,
          productId: product.id,
          sku: product.sku,
          name: product.name,
          image: product.image,
          price: product.price,
          hsnCode: product.hsnCode,
          gstRate: product.gstRate,
          weightGrams: product.weightGrams,
          size,
          color,
          quantity,
          customization,
        },
      ];
    });
    showToast(`Added ${product.name} (${size}) to cart`);
    setCartOpen(true);
  };

  const updateCartQty = (lineKey, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.lineKey === lineKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (lineKey) => {
    setCart((prev) => prev.filter((item) => item.lineKey !== lineKey));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCouponCode('');
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // --- Cart Totals & Coupon Validation ---
  const cartSummary = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    let discount = 0;
    let couponError = '';
    let activeCoupon = null;

    if (appliedCouponCode.trim()) {
      const found = store.coupons.find(
        (c) => c.code.toUpperCase() === appliedCouponCode.trim().toUpperCase() && c.active
      );
      if (!found) {
        couponError = 'Invalid or inactive coupon code';
      } else if (subtotal < Number(found.minOrder || 0)) {
        couponError = `Minimum order ₹${found.minOrder} required`;
      } else {
        activeCoupon = found;
        if (found.type === 'percentage') {
          discount = Math.round((subtotal * Number(found.value)) / 100);
        } else if (found.type === 'flat') {
          discount = Math.min(subtotal, Number(found.value));
        } else if (found.type === 'bogo') {
          if (itemCount >= 2) {
            const minPrice = Math.min(...cart.map((i) => i.price));
            discount = Math.round((minPrice * Number(found.value)) / 100);
          } else {
            couponError = 'Add at least 2 items for BOGO offer';
          }
        }
      }
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const freeShippingThreshold = Number(store.settings.freeShippingThreshold || 999);
    const shipping =
      afterDiscount === 0 || afterDiscount >= freeShippingThreshold
        ? 0
        : Number(store.settings.shippingFee || 79);

    return {
      subtotal,
      itemCount,
      discount,
      shipping,
      total: afterDiscount + shipping,
      activeCoupon,
      couponError,
      freeShippingRemaining: Math.max(0, freeShippingThreshold - afterDiscount),
    };
  }, [cart, appliedCouponCode, store.coupons, store.settings]);

  // --- Checkout / Place Order (Uploads customer artwork to Google Drive Orders/<orderId>/ & saves to Firestore) ---
  const placeOrder = async (customerInfo, paymentMethod) => {
    const codFee = paymentMethod === 'COD' ? Number(store.settings.codFee || 49) : 0;
    const draftOrder = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      customer: customerInfo,
      items: cart.map(({ lineKey, image, ...rest }) => rest),
      subtotal: cartSummary.subtotal,
      discount: cartSummary.discount,
      couponCode: cartSummary.activeCoupon?.code || '',
      shipping: cartSummary.shipping,
      codFee,
      total: cartSummary.total + codFee,
      paymentMethod,
      status: paymentMethod === 'COD' ? 'COD Pending' : 'Paid',
      courier: 'Unassigned',
      awb: '',
    };

    const savedOrder = await submitOrderToBackend(draftOrder);

    // Deduct stock & prepend saved order (with Google Drive artwork links)
    setStore((prev) => ({
      ...prev,
      orders: [savedOrder, ...prev.orders],
      products: prev.products.map((p) => {
        const orderedQty = cart
          .filter((c) => c.productId === p.id)
          .reduce((s, c) => s + c.quantity, 0);
        return orderedQty > 0 ? { ...p, stock: Math.max(0, p.stock - orderedQty) } : p;
      }),
    }));

    clearCart();
    showToast(`Order ${savedOrder.id} placed & synced!`);
    return savedOrder;
  };

  // --- CMS & Admin Mutators ---
  const updateSettings = (patch) =>
    setStore((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));

  const updateAnnouncement = (patch) =>
    setStore((prev) => ({ ...prev, announcement: { ...prev.announcement, ...patch } }));

  const updateFlashSale = (patch) =>
    setStore((prev) => ({ ...prev, flashSale: { ...prev.flashSale, ...patch } }));

  const updateSections = (nextSections) =>
    setStore((prev) => ({ ...prev, sections: nextSections }));

  const updateHeroBanners = (nextBanners) =>
    setStore((prev) => ({ ...prev, heroBanners: nextBanners }));

  const updateBrandStory = (patch) =>
    setStore((prev) => ({ ...prev, brandStory: { ...prev.brandStory, ...patch } }));

  const updateFaqs = (nextFaqs) => setStore((prev) => ({ ...prev, faqs: nextFaqs }));

  const saveProduct = (product) => {
    setStore((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      const products = exists
        ? prev.products.map((p) => (p.id === product.id ? product : p))
        : [{ ...product, id: product.id || `prod-${Date.now()}` }, ...prev.products];
      return { ...prev, products };
    });
    showToast(`Saved "${product.name}"`);
  };

  const deleteProduct = (productId) => {
    setStore((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
    showToast('Product deleted', 'info');
  };

  const bulkImportProducts = (importedList) => {
    setStore((prev) => ({
      ...prev,
      products: [...importedList, ...prev.products],
    }));
    showToast(`Imported ${importedList.length} products from CSV`);
  };

  const updateOrder = (orderId, patch) => {
    setStore((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, ...patch } : o)),
    }));
    showToast(`Updated order ${orderId}`);
  };

  const saveCoupon = (coupon) => {
    setStore((prev) => {
      const exists = prev.coupons.some((c) => c.id === coupon.id);
      const coupons = exists
        ? prev.coupons.map((c) => (c.id === coupon.id ? coupon : c))
        : [{ ...coupon, id: `cpn-${Date.now()}` }, ...prev.coupons];
      return { ...prev, coupons };
    });
    showToast(`Saved coupon ${coupon.code}`);
  };

  const deleteCoupon = (couponId) => {
    setStore((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.id !== couponId),
    }));
    showToast('Coupon removed', 'info');
  };

  const importFullStoreJson = (jsonObj) => {
    setStore({ ...INITIAL_STORE_DATA, ...jsonObj });
    showToast('Store configuration restored from JSON');
  };

  const resetDemoData = () => {
    clearStoreState();
    setStore(INITIAL_STORE_DATA);
    showToast('Store reset to default Club Leno demo data', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        store,
        viewMode,
        setViewMode,
        adminRole,
        setAdminRole,
        currency,
        setCurrency,
        cart,
        wishlist,
        cartOpen,
        setCartOpen,
        checkoutOpen,
        setCheckoutOpen,
        selectedProduct,
        setSelectedProduct,
        activeCategory,
        setActiveCategory,
        searchQuery,
        setSearchQuery,
        appliedCouponCode,
        setAppliedCouponCode,
        cartSummary,
        toast,
        showToast,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        placeOrder,
        updateSettings,
        updateAnnouncement,
        updateFlashSale,
        updateSections,
        updateHeroBanners,
        updateBrandStory,
        updateFaqs,
        saveProduct,
        deleteProduct,
        bulkImportProducts,
        updateOrder,
        saveCoupon,
        deleteCoupon,
        importFullStoreJson,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
