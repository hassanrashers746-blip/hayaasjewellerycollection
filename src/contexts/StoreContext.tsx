import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { apiFetch } from '../lib/api';
import { useAuth } from './AuthContext';
import type { CartItem, WishlistItem, StoreSettings, ShippingConfig, BrandContactConfig } from '../types';

export interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

const DEFAULT_SHIPPING: ShippingConfig = {
  standard_fee: 250,
  express_fee: 500,
  free_shipping_threshold: 5000,
  cod_fee: 0,
  estimated_days_major: '2–4 business days',
  estimated_days_other: '4–6 business days',
  announcement: 'Discover Your Everyday Elegance  |  Delivery Across Pakistan',
};

const DEFAULT_CONTACT: BrandContactConfig = {
  whatsapp_number: '923222295508',
  instagram_handle: '@hayaasjewellerycollection',
  instagram_url: 'https://www.instagram.com/hayaasjewellerycollection/',
  email: 'concierge@hayaas.pk',
  phone_display: '03222295508',
  studio_hours: 'Mon – Sat, 10:00 AM – 8:00 PM PKT',
  bank_name: 'Meezan Bank Limited',
  account_title: 'Hayaas Jewellery Collection',
  account_number: '0214-0105928371',
  iban: 'PK42MEZN0002140105928371',
};

interface StoreContextValue {
  cart: CartItem[];
  wishlist: WishlistItem[];
  cartCount: number;
  cartSubtotal: number;
  wishlistIds: Set<number>;
  shippingConfig: ShippingConfig;
  brandContact: BrandContactConfig;
  cartOpen: boolean;
  searchOpen: boolean;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  refreshCart: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  refreshSettings: () => Promise<void>;
  addToCart: (productId: number, quantity?: number, openDrawer?: boolean) => Promise<void>;
  updateCartQty: (cartItemId: number, quantity: number) => Promise<void>;
  removeCartItem: (cartItemId: number) => Promise<void>;
  toggleWishlist: (productId: number) => Promise<void>;
  isWishlisted: (productId: number) => boolean;
  toasts: Toast[];
  showToast: (message: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
}

const StoreContext = createContext<StoreContextValue>({} as StoreContextValue);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const data = await apiFetch<CartItem[]>('/api/bag?type=cart');
      setCart(Array.isArray(data) ? data : []);
    } catch {
      // silent during initial boot
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const data = await apiFetch<WishlistItem[]>('/api/bag?type=wishlist');
      setWishlist(Array.isArray(data) ? data : []);
    } catch {
      // silent during initial boot
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await apiFetch<StoreSettings>('/api/settings');
      if (data) setSettings(data);
    } catch {
      // fallback defaults remain
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    refreshCart();
    refreshWishlist();
  }, [user?.id, refreshCart, refreshWishlist]);

  const addToCart = useCallback(
    async (productId: number, quantity = 1, openDrawer = true) => {
      try {
        await apiFetch('/api/bag?type=cart', {
          method: 'POST',
          body: JSON.stringify({ product_id: productId, quantity }),
        });
        await refreshCart();
        showToast('Added to your shopping bag');
        if (openDrawer) setCartOpen(true);
      } catch (err) {
        showToast((err as Error).message || 'Could not add item to bag', 'error');
      }
    },
    [refreshCart, showToast]
  );

  const updateCartQty = useCallback(
    async (cartItemId: number, quantity: number) => {
      try {
        await apiFetch('/api/bag?type=cart', {
          method: 'PUT',
          body: JSON.stringify({ id: cartItemId, quantity }),
        });
        await refreshCart();
      } catch (err) {
        showToast((err as Error).message || 'Could not update quantity', 'error');
      }
    },
    [refreshCart, showToast]
  );

  const removeCartItem = useCallback(
    async (cartItemId: number) => {
      try {
        await apiFetch('/api/bag?type=cart', {
          method: 'DELETE',
          body: JSON.stringify({ id: cartItemId }),
        });
        await refreshCart();
        showToast('Removed from your bag', 'info');
      } catch (err) {
        showToast((err as Error).message || 'Could not remove item', 'error');
      }
    },
    [refreshCart, showToast]
  );

  const toggleWishlist = useCallback(
    async (productId: number) => {
      try {
        const res = await apiFetch<{ wishlisted: boolean }>('/api/bag?type=wishlist', {
          method: 'POST',
          body: JSON.stringify({ product_id: productId }),
        });
        await refreshWishlist();
        showToast(res.wishlisted ? 'Saved to your wishlist' : 'Removed from wishlist', 'info');
      } catch (err) {
        showToast((err as Error).message || 'Could not update wishlist', 'error');
      }
    },
    [refreshWishlist, showToast]
  );

  const wishlistIds = new Set(wishlist.map((w) => w.product_id));
  const isWishlisted = useCallback((productId: number) => wishlistIds.has(productId), [wishlist]);
  const cartCount = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + Number(item.products?.price || 0) * Number(item.quantity || 0),
    0
  );

  const shippingConfig = { ...DEFAULT_SHIPPING, ...(settings.shipping_config || {}) };
  const brandContact = { ...DEFAULT_CONTACT, ...(settings.brand_contact || {}) };

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        cartCount,
        cartSubtotal,
        wishlistIds,
        shippingConfig,
        brandContact,
        cartOpen,
        searchOpen,
        setCartOpen,
        setSearchOpen,
        refreshCart,
        refreshWishlist,
        refreshSettings,
        addToCart,
        updateCartQty,
        removeCartItem,
        toggleWishlist,
        isWishlisted,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
