import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  CartItem,
  Order,
  OrderShipping,
  PaymentMethod,
  Roupa,
} from "../types";

export const CART_STORAGE_KEY = "revest_cart";
export const ORDERS_STORAGE_KEY = "revest_orders";
export const FREE_SHIPPING_THRESHOLD = 1200;
export const STANDARD_SHIPPING_FEE = 45;

export interface PlaceOrderInput {
  shipping: OrderShipping;
  paymentMethod: PaymentMethod;
  userId?: string;
}

interface CartContextValue {
  items: CartItem[];
  orders: Order[];
  isOpen: boolean;
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (product: Roupa, selectedSize?: string, openCart?: boolean) => void;
  updateQuantity: (productId: string, size: string, delta: number) => void;
  removeItem: (productId: string, size: string) => void;
  clearCart: () => void;
  placeOrder: (input: PlaceOrderInput) => Order;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(ORDERS_STORAGE_KEY, [])
  );
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignora indisponibilidade de storage
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignora indisponibilidade de storage
    }
  }, [orders]);

  const openDrawer = useCallback(() => setIsOpen(true), []);
  const closeDrawer = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (product: Roupa, selectedSize?: string, openCart = true) => {
      const size = (selectedSize || product.size || "U").trim().toUpperCase();
      setItems((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.size === size
        );
        if (idx !== -1) {
          return prev.map((item, i) =>
            i === idx ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            entityType: product.entityType ?? "roupas",
            name: product.name,
            category: product.category,
            color: product.color,
            size,
            price: product.price,
            cover: product.cover,
            quantity: 1,
          },
        ];
      });
      if (openCart) {
        setIsOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: string, size: string, delta: number) => {
      setItems((prev) =>
        prev
          .map((item) => {
            if (item.productId === productId && item.size === size) {
              return { ...item, quantity: item.quantity + delta };
            }
            return item;
          })
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const removeItem = useCallback((productId: string, size: string) => {
    setItems((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.size === size)
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [items]
  );

  const shippingFee = useMemo(() => {
    if (items.length === 0 || subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
    return STANDARD_SHIPPING_FEE;
  }, [items.length, subtotal]);

  const total = useMemo(() => subtotal + shippingFee, [subtotal, shippingFee]);

  const placeOrder = useCallback(
    (input: PlaceOrderInput): Order => {
      const code = `RV-${Math.floor(100000 + Math.random() * 900000)}`;
      const order: Order = {
        id: code,
        userId: input.userId,
        createdAt: new Date().toISOString(),
        status: "confirmado",
        items: [...items],
        subtotal,
        shippingFee,
        total,
        paymentMethod: input.paymentMethod,
        shipping: input.shipping,
      };
      setOrders((prev) => [order, ...prev]);
      setItems([]);
      return order;
    },
    [items, subtotal, shippingFee, total]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      orders,
      isOpen,
      itemCount,
      subtotal,
      shippingFee,
      total,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      placeOrder,
    }),
    [
      items,
      orders,
      isOpen,
      itemCount,
      subtotal,
      shippingFee,
      total,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      placeOrder,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
