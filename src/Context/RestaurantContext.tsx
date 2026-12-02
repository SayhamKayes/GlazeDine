import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { DishProduct, SiteSettings } from '../../backend/core/types';
import { useLiveSync } from '../hooks/useLiveSync';
import { apiService } from '../services/api';
import {
  calculateCartTotals,
  upsertCartItem,
  type CartEntry,
  type CartTotals,
} from '../utils/restaurantLogic';

interface RestaurantContextValue {
  products: DishProduct[];
  settings: SiteSettings | null;
  loading: boolean;
  error: string | null;
  cart: CartEntry[];
  cartTotals: CartTotals;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (productId: string, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, delta: number) => void;
  clearCart: () => void;
  refreshPublicData: () => Promise<void>;
  reactToDish: (productId: string, delta: 1 | -1) => Promise<void>;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  lastSyncTick: number;
}

const DEFAULT_SETTINGS_FALLBACK: Pick<
  SiteSettings,
  'deliveryFee' | 'freeDeliveryThreshold' | 'taxRate'
> = {
  deliveryFee: 4.5,
  freeDeliveryThreshold: 45,
  taxRate: 0.08,
};

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

export function RestaurantProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<DishProduct[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [lastSyncTick, setLastSyncTick] = useState(0);

  const refreshPublicData = useCallback(async () => {
    try {
      const [nextProducts, nextSettings] = await Promise.all([
        apiService.getProducts(),
        apiService.getSettings(),
      ]);
      setProducts(nextProducts);
      setSettings(nextSettings);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load menu right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useLiveSync((msg) => {
    setLastSyncTick(msg.ts);
    if (msg.topic === 'products' || msg.topic === 'settings') {
      void refreshPublicData();
    }
  });

  const addToCart = useCallback((productId: string, openDrawer = true) => {
    setCart((prev) => upsertCartItem(prev, productId, 1));
    if (openDrawer) {
      setIsCartOpen(true);
    }
  }, []);

  const updateCartQty = useCallback((productId: string, delta: number) => {
    setCart((prev) => upsertCartItem(prev, productId, delta));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const reactToDish = useCallback(async (productId: string, delta: 1 | -1) => {
    const updated = await apiService.reactToProduct(productId, delta);
    setProducts((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  }, []);

  const cartTotals = useMemo(
    () =>
      calculateCartTotals(
        cart,
        products,
        settings ?? DEFAULT_SETTINGS_FALLBACK
      ),
    [cart, products, settings]
  );

  const value = useMemo<RestaurantContextValue>(
    () => ({
      products,
      settings,
      loading,
      error,
      cart,
      cartTotals,
      isCartOpen,
      setIsCartOpen,
      addToCart,
      updateCartQty,
      clearCart,
      refreshPublicData,
      reactToDish,
      adminToken,
      setAdminToken,
      lastSyncTick,
    }),
    [
      products,
      settings,
      loading,
      error,
      cart,
      cartTotals,
      isCartOpen,
      addToCart,
      updateCartQty,
      clearCart,
      refreshPublicData,
      reactToDish,
      adminToken,
      lastSyncTick,
    ]
  );

  return (
    <RestaurantContext.Provider value={value}>
      {children}
    </RestaurantContext.Provider>
  );
}

export function useRestaurant(): RestaurantContextValue {
  const ctx = useContext(RestaurantContext);
  if (!ctx) {
    throw new Error('useRestaurant must be used within RestaurantProvider');
  }
  return ctx;
}
