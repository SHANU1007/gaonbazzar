// Customer cart context. Multi-vendor: items can come from different shops.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { productById, shopById, type Product, type Shop } from "@/src/mockCustomer";

export type CartItem = { product_id: string; qty: number };

type CartCtx = {
  items: CartItem[];
  count: number;
  add: (productId: string) => void;
  remove: (productId: string) => void;
  inc: (productId: string) => void;
  dec: (productId: string) => void;
  clear: () => void;
  byShop: { shop: Shop; items: (CartItem & { product: Product })[] }[];
  itemTotal: number;
  deliveryFee: number;
  grandTotal: number;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const add = useCallback((id: string) => {
    setItems((prev) => {
      const found = prev.find((i) => i.product_id === id);
      if (found) return prev.map((i) => (i.product_id === id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { product_id: id, qty: 1 }];
    });
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.product_id !== id));
  }, []);

  const inc = useCallback((id: string) => add(id), [add]);

  const dec = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev
        .map((i) => (i.product_id === id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0);
      return next;
    });
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const byShop = useMemo(() => {
    const map: Record<string, { shop: Shop; items: (CartItem & { product: Product })[] }> = {};
    for (const it of items) {
      const p = productById(it.product_id);
      if (!p) continue;
      const s = shopById(p.shop_id);
      if (!s) continue;
      if (!map[s.id]) map[s.id] = { shop: s, items: [] };
      map[s.id].items.push({ ...it, product: p });
    }
    return Object.values(map);
  }, [items]);

  const itemTotal = useMemo(
    () =>
      items.reduce((sum, i) => {
        const p = productById(i.product_id);
        return sum + (p ? p.price * i.qty : 0);
      }, 0),
    [items],
  );

  const deliveryFee = useMemo(() => byShop.reduce((sum, _g, idx) => sum + (idx === 0 ? 15 : 10), 0), [byShop]);
  const grandTotal = itemTotal + deliveryFee;
  const count = items.reduce((s, i) => s + i.qty, 0);

  const value: CartCtx = { items, count, add, remove, inc, dec, clear, byShop, itemTotal, deliveryFee, grandTotal };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart must be used within CartProvider");
  return v;
}
