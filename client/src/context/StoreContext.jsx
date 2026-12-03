import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { INITIAL_PRODUCTS } from '../data/initialCatalog';
import { storeApi } from '../services/api';

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  CART: 'atelier_cart_v1',
  WISHLIST: 'atelier_wishlist_v1',
};
const CATALOG_CACHE_TTL_MS = 60_000;
const CATALOG_PAGE_SIZE = 24;
let catalogCache = { products: null, expiresAt: 0, request: null };

const getCatalog = () => {
  if (catalogCache.products && catalogCache.expiresAt > Date.now()) {
    return Promise.resolve(catalogCache.products);
  }
  if (catalogCache.request) return catalogCache.request;

  const request = storeApi.getProducts({ page: 1, limit: CATALOG_PAGE_SIZE })
    .then((response) => {
      catalogCache = {
        products: response,
        expiresAt: Date.now() + CATALOG_CACHE_TTL_MS,
        request: null,
      };
      return response;
    })
    .catch((error) => {
      catalogCache.request = null;
      throw error;
    });
  catalogCache.request = request;
  return request;
};

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const normalizeProduct = (product, index = 0) => ({
  ...product,
  id: product._id || product.id || `prod-${index + 1}`,
  slug: product.slug,
  sku: product.sku,
  title: product.title,
  categoryName: product.categoryName || 'Sweatshirts',
  price: Number(product.price) || 0,
  isFeatured: Boolean(product.isFeatured),
  images: {
    ...(product.images || {}),
    front: product.images?.front || '/image_e98eb2.jpg',
    back: product.images?.back || product.images?.front || '/image_e98ef4.jpg',
    gallery: Array.isArray(product.images?.gallery) ? product.images.gallery : [],
  },
  sizes: Array.isArray(product.sizes) ? product.sizes : [],
});

export const StoreProvider = ({ children }) => {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogHasMore, setCatalogHasMore] = useState(false);
  const [catalogLoadingMore, setCatalogLoadingMore] = useState(false);
  const [catalogLoadMoreError, setCatalogLoadMoreError] = useState('');
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.CART, []));
  const [wishlist, setWishlist] = useState(() => readStorage(STORAGE_KEYS.WISHLIST, []));
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [freeShippingThreshold] = useState(250);
  const [toast, setToast] = useState(null);
  const [bagToast, setBagToast] = useState(null);
  const [productDetails, setProductDetails] = useState(null);
  const [productDetailsLoading, setProductDetailsLoading] = useState(false);
  const productDetailsRequest = useRef(0);
  const [orderTrackingSession, setOrderTrackingSession] = useState(null);
  const orderTrackingRequest = useRef(0);

  useEffect(() => {
    if (!bagToast) return undefined;

    const toastId = bagToast.id;
    const timeoutId = setTimeout(() => {
      setBagToast((current) => (current?.id === toastId ? null : current));
    }, 4500);

    return () => clearTimeout(timeoutId);
  }, [bagToast]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
    } catch {
      // ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    let active = true;
    getCatalog()
      .then((res) => {
        if (active && Array.isArray(res.products) && res.products.length > 0) {
          const normalized = res.products.map(normalizeProduct);
          setProducts(normalized);
          setCatalogPage(Number(res.page) || 1);
          setCatalogHasMore(Boolean(res.hasNextPage));
          setCart((currentCart) =>
            currentCart.map((item) => {
              const product = normalized.find((candidate) =>
                [candidate._id, candidate.id].some(
                  (id) => id && String(id) === String(item.productId)
                ) ||
                (item.sku && candidate.sku === item.sku) ||
                (item.slug && candidate.slug === item.slug)
              );
              if (!product) return item;

              const canonicalId = product._id || product.id;
              return {
                ...item,
                productId: canonicalId,
                sku: product.sku || item.sku,
                slug: product.slug || item.slug,
                title: product.title || item.title,
                price: Number(product.price) || item.price,
                image: item.image || product.images?.front || '',
              };
            })
          );
        }
      })
      .catch(() => {
        // Keep initialCatalog fallback seamlessly if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const loadMoreCatalogProducts = useCallback(async () => {
    if (!catalogHasMore || catalogLoadingMore) return;
    setCatalogLoadingMore(true);
    setCatalogLoadMoreError('');
    try {
      const response = await storeApi.getProducts({
        page: catalogPage + 1,
        limit: CATALOG_PAGE_SIZE,
      });
      const normalized = (response.products || []).map((product, index) =>
        normalizeProduct(product, products.length + index)
      );
      const existingIds = new Set(products.map((product) => String(product._id || product.id)));
      const additions = normalized.filter(
        (product) => !existingIds.has(String(product._id || product.id))
      );
      const combined = [...products, ...additions];
      setProducts(combined);
      if (catalogCache.products) {
        catalogCache.products = {
          ...catalogCache.products,
          ...response,
          products: combined,
        };
        catalogCache.expiresAt = Date.now() + CATALOG_CACHE_TTL_MS;
      }
      setCatalogPage(Number(response.page) || catalogPage + 1);
      setCatalogHasMore(Boolean(response.hasNextPage));
    } catch (error) {
      setCatalogLoadMoreError(error.message || 'Could not load more products.');
    } finally {
      setCatalogLoadingMore(false);
    }
  }, [catalogHasMore, catalogLoadingMore, catalogPage, products]);

  const openProductDetails = async (product, extraFields = {}) => {
    if (!product) return;

    const requestId = productDetailsRequest.current + 1;
    productDetailsRequest.current = requestId;
    const fallbackProduct = normalizeProduct({ ...product, ...extraFields });
    setProductDetails(fallbackProduct);
    setProductDetailsLoading(Boolean(product.slug));

    if (!product.slug) {
      setProductDetailsLoading(false);
      return;
    }

    try {
      const response = await storeApi.getProductBySlug(product.slug);
      if (productDetailsRequest.current !== requestId || !response?.product) return;

      const fetchedProduct = normalizeProduct(
        {
          ...fallbackProduct,
          ...response.product,
          images: { ...fallbackProduct.images, ...response.product.images },
          colors: response.product.colors || fallbackProduct.colors,
          variants: response.product.variants || fallbackProduct.variants,
        },
        0
      );
      setProductDetails(fetchedProduct);
    } catch {
      // The in-memory catalog item remains available when details cannot be fetched.
    } finally {
      if (productDetailsRequest.current === requestId) {
        setProductDetailsLoading(false);
      }
    }
  };

  const closeProductDetails = useCallback(() => {
    productDetailsRequest.current += 1;
    setProductDetails(null);
    setProductDetailsLoading(false);
  }, []);

  const openOrderTracking = (prefill = {}) => {
    orderTrackingRequest.current += 1;
    setOrderTrackingSession({ ...prefill, requestId: orderTrackingRequest.current });
  };

  const closeOrderTracking = useCallback(() => setOrderTrackingSession(null), []);

  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id ? null : prev));
    }, 2800);
  };

  const addToCart = (product, size = 'M', quantity = 1, variant = null) => {
    const prodId = product.id || product._id;
    const colorName =
      typeof variant?.colorName === 'string' ? variant.colorName : '';
    const colorHex = typeof variant?.colorHex === 'string' ? variant.colorHex : '';
    const itemKey = colorName
      ? `${prodId}__${size}__${colorName}`
      : `${prodId}__${size}`;

    const addedItem = {
      key: itemKey,
      productId: prodId,
      slug: product.slug || '',
      title: product.title,
      sku: product.sku || '',
      price: Number(product.price) || 0,
      size,
      colorName,
      colorHex,
      quantity,
      image: product.images?.front || '/image_e98eb2.jpg',
    };

    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.key === itemKey);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [...prev, addedItem];
    });

    setBagToast({ ...addedItem, id: `${Date.now()}-${Math.random()}` });
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setCart([]);
    setCouponCode('');
    setDiscountAmount(0);
  };

  const toggleWishlist = (product) => {
    const prodId = product.id || product._id;
    setWishlist((prev) => {
      const exists = prev.some((item) => item.id === prodId);
      if (exists) {
        showToast('Removed from wishlist');
        return prev.filter((item) => item.id !== prodId);
      }
      showToast('Saved to wishlist');
      return [
        ...prev,
        {
          id: prodId,
          title: product.title,
          price: product.price,
          image: product.images?.front || '/image_e98eb2.jpg',
        },
      ];
    });
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const applyCoupon = async (rawCode) => {
    const normalized = String(rawCode || '').trim().toUpperCase();
    if (!normalized) {
      setCouponCode('');
      setDiscountAmount(0);
      showToast('Enter a promo code first');
      return false;
    }

    try {
      const res = await storeApi.validateCoupon(normalized, subtotal);
      setCouponCode(res.code || normalized);
      setDiscountAmount(Number(res.discountAmount) || 0);
      showToast(`Applied ${res.code || normalized}`);
      return true;
    } catch {
      setCouponCode('');
      setDiscountAmount(0);
      showToast('Invalid promo code');
      return false;
    }
  };

  const freeShippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const remainingForFreeShipping = Math.max(0, Number((freeShippingThreshold - subtotal).toFixed(2)));

  const value = {
    products,
    catalogHasMore,
    catalogLoadingMore,
    catalogLoadMoreError,
    loadMoreCatalogProducts,
    cart,
    wishlist,
    subtotal,
    couponCode,
    discountAmount,
    freeShippingThreshold,
    freeShippingProgress,
    remainingForFreeShipping,
    toast,
    bagToast,
    productDetails,
    productDetailsLoading,
    orderTrackingSession,
    showToast,
    dismissBagToast: () => setBagToast(null),
    openProductDetails,
    closeProductDetails,
    openOrderTracking,
    closeOrderTracking,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    applyCoupon,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
