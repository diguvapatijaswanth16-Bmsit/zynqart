import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartLine, Needs, Order, PriceAlert, Product, SessionUser } from "@shared/types";
import { dataText, tr, type LangCode } from "@shared/i18n";
import { api } from "./api";
import { useToast } from "@/components/Toaster";
import { cityLabel, cityOf, deliveryHours, etaText, orderCode } from "./orders";

const LS = {
  wishlist: "zyn.wishlist",
  alerts: "zyn.alerts",
  compare: "zyn.compare",
  language: "zyn.language",
  theme: "zyn.theme",
  needs: "zyn.needs",
  cart: "zyn.cart",
  orders: "zyn.orders",
  city: "zyn.city",
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — non fatal */
  }
}

interface AppStore {
  products: Product[];
  productsLoading: boolean;
  productsError: string | null;
  reloadProducts: () => Promise<void>;

  user: SessionUser | null;
  authReady: boolean;
  aiEnabled: boolean;
  googleEnabled: boolean;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;

  wishlist: string[];
  toggleWishlist: (product: Product) => Promise<void>;
  isSaved: (id: string) => boolean;

  compare: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;

  cart: CartLine[];
  cartCount: number;
  addToCart: (product: Product, qty?: number) => void;
  setCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;

  alerts: PriceAlert[];
  addAlert: (product: Product, targetPrice: number) => Promise<void>;
  removeAlert: (productId: string) => Promise<void>;

  orders: Order[];
  city: string;
  setCity: (city: string) => void;
  placeOrder: () => Order | null;
  cancelOrder: (orderId: string) => void;

  language: LangCode;
  setLanguage: (lang: LangCode) => void;

  theme: "dark" | "light";
  toggleTheme: () => void;

  needs: Needs | null;
  setNeeds: (needs: Needs | null) => void;
}

const StoreContext = createContext<AppStore | null>(null);

export function useStore(): AppStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside AppProvider");
  return store;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { push } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>(() => read<string[]>(LS.wishlist, []));
  const [compare, setCompare] = useState<string[]>(() => read<string[]>(LS.compare, []));
  const [cart, setCart] = useState<CartLine[]>(() => read<CartLine[]>(LS.cart, []));
  const [orders, setOrders] = useState<Order[]>(() => read<Order[]>(LS.orders, []));
  const [city, setCity] = useState<string>(() => read<string>(LS.city, "bengaluru"));
  const [alerts, setAlerts] = useState<PriceAlert[]>(() => read<PriceAlert[]>(LS.alerts, []));
  const [language, setLanguageState] = useState<LangCode>(() => read<LangCode>(LS.language, "en"));
  const [theme, setTheme] = useState<"dark" | "light">(() => read<"dark" | "light">(LS.theme, "dark"));
  const [needs, setNeedsState] = useState<Needs | null>(() => read<Needs | null>(LS.needs, null));

  const reloadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const { products: list } = await api.products();
      setProducts(list);
    } catch (error) {
      setProductsError(error instanceof Error ? error.message : "Could not load products");
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadProducts();
    void api.providers().then((p) => {
      setAiEnabled(p.ai);
      setGoogleEnabled(p.google);
    }).catch(() => undefined);
  }, [reloadProducts]);

  const mergeLocalWishlist = useCallback(async (nextUser: SessionUser, localIds: string[]) => {
    try {
      const merged = await api.mergeWishlist(localIds);
      const ids = merged.items.map((i) => i.productId);
      setWishlist(ids);
      write(LS.wishlist, ids);
      if (localIds.length) push({ title: tr(language, "toast.wishlistSynced"), description: tr(language, "toast.wishlistSyncedDesc"), variant: "success" });
      return nextUser;
    } catch {
      return nextUser;
    }
  }, [language, push]);

  const refreshUser = useCallback(async () => {
    try {
      const { user: next } = await api.me();
      setUser(next);
      if (next) {
        const remote = await api.wishlist();
        const localIds = read<string[]>(LS.wishlist, []);
        if (localIds.length) {
          await mergeLocalWishlist(next, localIds);
        } else {
          const ids = remote.items.map((i) => i.productId);
          setWishlist(ids);
          write(LS.wishlist, ids);
        }
        const serverAlerts = await api.alerts();
        const mergedAlerts = [...serverAlerts.alerts, ...read<PriceAlert[]>(LS.alerts, []).filter((a) => !serverAlerts.alerts.some((s) => s.productId === a.productId))];
        setAlerts(mergedAlerts);
        write(LS.alerts, mergedAlerts);
      }
    } catch {
      /* offline — guests keep using localStorage */
    } finally {
      setAuthReady(true);
    }
  }, [mergeLocalWishlist]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    write(LS.theme, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => write(LS.wishlist, wishlist), [wishlist]);
  useEffect(() => write(LS.compare, compare), [compare]);
  useEffect(() => write(LS.cart, cart), [cart]);
  useEffect(() => write(LS.orders, orders), [orders]);
  useEffect(() => write(LS.city, city), [city]);
  useEffect(() => write(LS.alerts, alerts), [alerts]);
  useEffect(() => write(LS.language, language), [language]);
  useEffect(() => write(LS.needs, needs), [needs]);

  const toggleWishlist = useCallback<AppStore["toggleWishlist"]>(
    async (product) => {
      const saved = wishlist.includes(product.id);
      // optimistic update
      setWishlist((current) => (saved ? current.filter((id) => id !== product.id) : [product.id, ...current]));
      push({
        title: saved
          ? tr(language, "toast.removedWishlist")
          : tr(language, "toast.savedProduct", { name: dataText(product.name, language) }),
        description: saved
          ? undefined
          : user
            ? tr(language, "toast.syncedAccount")
            : tr(language, "toast.savedDevice"),
        variant: saved ? "default" : "success",
      });
      try {
        if (user) {
          await (saved ? api.removeWish(product.id) : api.addWish(product.id));
        }
      } catch (error) {
        setWishlist((current) => (saved ? [product.id, ...current] : current.filter((id) => id !== product.id)));
        push({
          title: tr(language, "toast.wishlistFailed"),
          description: error instanceof Error ? error.message : tr(language, "toast.tryAgain"),
          variant: "error",
        });
      }
    },
    [language, push, user, wishlist],
  );

  const toggleCompare = useCallback<AppStore["toggleCompare"]>(
    (id) => {
      setCompare((current) => {
        if (current.includes(id)) return current.filter((x) => x !== id);
        if (current.length >= 4) {
          push({
            title: tr(language, "toast.compareLimit"),
            description: tr(language, "toast.compareLimitDesc"),
            variant: "error",
          });
          return current;
        }
        return [...current, id];
      });
    },
    [language, push],
  );

  const addAlert = useCallback<AppStore["addAlert"]>(
    async (product, targetPrice) => {
      const target = Math.max(1, Math.round(targetPrice));
      setAlerts((current) => [
        { productId: product.id, targetPrice: target, createdAt: Date.now() },
        ...current.filter((a) => a.productId !== product.id),
      ]);
      try {
        await api.addAlert(product.id, target);
        push({
          title: tr(language, "toast.alertSet"),
          description: tr(language, "toast.alertSetDesc", {
            name: dataText(product.name, language),
            price: `₹${target.toLocaleString("en-IN")}`,
          }),
          variant: "success",
        });
      } catch (error) {
        push({
          title: tr(language, "toast.alertDevice"),
          description: error instanceof Error ? error.message : undefined,
          variant: "error",
        });
      }
    },
    [language, push],
  );

  const removeAlert = useCallback<AppStore["removeAlert"]>(
    async (productId) => {
      setAlerts((current) => current.filter((a) => a.productId !== productId));
      try {
        await api.removeAlert(productId);
      } catch {
        /* local removal is enough for guests */
      }
    },
    [],
  );

  const signOut = useCallback(async () => {
    await api.logout();
    setUser(null);
    push({ title: tr(language, "toast.signedOut"), description: tr(language, "toast.signedOutDesc") });
  }, [language, push]);

  const setLanguage = useCallback((next: LangCode) => {
    setLanguageState(next);
  }, []);

  const clearCompare = useCallback(() => setCompare([]), []);

  const addToCart = useCallback<AppStore["addToCart"]>(
    (product, qty = 1) => {
      setCart((current) => {
        const existing = current.find((line) => line.productId === product.id);
        if (existing) {
          return current.map((line) =>
            line.productId === product.id ? { ...line, qty: Math.min(9, line.qty + qty) } : line,
          );
        }
        return [...current, { productId: product.id, qty }];
      });
      push({
        title: tr(language, "cart.added"),
        description: tr(language, "cart.addedDesc", { name: dataText(product.name, language) }),
        variant: "success",
      });
    },
    [language, push],
  );

  const setCartQty = useCallback<AppStore["setCartQty"]>((productId, qty) => {
    setCart((current) =>
      qty <= 0
        ? current.filter((line) => line.productId !== productId)
        : current.map((line) =>
            line.productId === productId ? { ...line, qty: Math.min(9, Math.max(1, qty)) } : line,
          ),
    );
  }, []);

  const removeFromCart = useCallback<AppStore["removeFromCart"]>((productId) => {
    setCart((current) => current.filter((line) => line.productId !== productId));
  }, []);

  const placeOrder = useCallback<AppStore["placeOrder"]>(() => {
    const lines = cart
      .map((line) => {
        const product = products.find((p) => p.id === line.productId);
        return product ? { productId: product.id, name: product.name, qty: line.qty, price: product.price } : null;
      })
      .filter((line): line is { productId: string; name: string; qty: number; price: number } => Boolean(line));
    if (!lines.length) {
      push({ title: tr(language, "cart.emptyOrder"), variant: "error" });
      return null;
    }
    const destination = cityOf(city);
    const hours = deliveryHours(destination.km);
    const now = Date.now();
    const order: Order = {
      id: orderCode(),
      items: lines,
      total: lines.reduce((sum, line) => sum + line.price * line.qty, 0),
      city: destination.id,
      distanceKm: destination.km,
      totalHours: hours,
      placedAt: now,
      etaAt: now + hours * 3600_000,
      cancelledAt: null,
    };
    setOrders((current) => [order, ...current]);
    setCart([]);
    push({
      title: tr(language, "orders.toast"),
      description: tr(language, "orders.toastDesc", {
        id: order.id,
        days: etaText(hours, language),
        city: cityLabel(destination.id, language),
      }),
      variant: "success",
    });
    return order;
  }, [cart, city, language, products, push]);

  const cancelOrder = useCallback<AppStore["cancelOrder"]>((orderId) => {
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, cancelledAt: order.cancelledAt ?? Date.now() } : order)),
    );
  }, []);

  const cartCount = cart.reduce((count, line) => count + line.qty, 0);

  const value = useMemo<AppStore>(
    () => ({
      products,
      productsLoading,
      productsError,
      reloadProducts,
      user,
      authReady,
      aiEnabled,
      googleEnabled,
      signOut,
      refreshUser,
      wishlist,
      toggleWishlist,
      isSaved: (id: string) => wishlist.includes(id),
      compare,
      toggleCompare,
      clearCompare,
      cart,
      cartCount,
      addToCart,
      setCartQty,
      removeFromCart,
      orders,
      city,
      setCity,
      placeOrder,
      cancelOrder,
      alerts,
      addAlert,
      removeAlert,
      language,
      setLanguage,
      theme,
      toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
      needs,
      setNeeds: setNeedsState,
    }),
    [
      addAlert, addToCart, aiEnabled, alerts, authReady, cancelOrder, cart, cartCount, city, clearCompare, compare,
      googleEnabled, language, needs, orders, placeOrder, products, productsError, productsLoading, refreshUser,
      reloadProducts, removeAlert, removeFromCart, setCartQty, setCity, setLanguage, signOut, theme, toggleCompare,
      toggleWishlist, user, wishlist,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
