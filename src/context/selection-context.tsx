import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { products, type Product } from "@/data/products";

const STORAGE_KEY = "rotinamis-selection-v1";

export type SelectedItem = { productId: string; quantity: number; color: string };

type SelectionContextValue = {
  items: SelectedItem[];
  count: number;
  note: string;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  setNote: (value: string) => void;
  addItem: (product: Product, color?: string) => void;
  updateQuantity: (productId: string, color: string, quantity: number) => void;
  removeItem: (productId: string, color: string) => void;
};

const SelectionContext = createContext<SelectionContextValue | null>(null);

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SelectedItem[]>([]);
  const [note, setNote] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (typeof parsed === "object" && parsed !== null && "items" in parsed && Array.isArray(parsed.items)) {
          const knownIds = new Set(products.map((product) => product.id));
          const restored = parsed.items.filter(
            (item): item is SelectedItem =>
              typeof item === "object" &&
              item !== null &&
              "productId" in item &&
              typeof item.productId === "string" &&
              knownIds.has(item.productId) &&
              "quantity" in item &&
              typeof item.quantity === "number" &&
              item.quantity > 0 &&
              "color" in item &&
              typeof item.color === "string",
          );
          setItems(restored);
          if ("note" in parsed && typeof parsed.note === "string") setNote(parsed.note);
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, note }));
  }, [hydrated, items, note]);

  const addItem = useCallback((product: Product, color = product.colors[0] ?? "Naturel") => {
    setItems((current) => {
      const existing = current.find((item) => item.productId === product.id && item.color === color);
      if (existing) {
        return current.map((item) =>
          item.productId === product.id && item.color === color
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...current, { productId: product.id, quantity: 1, color }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, color: string, quantity: number) => {
    setItems((current) =>
      quantity < 1
        ? current.filter((item) => item.productId !== productId || item.color !== color)
        : current.map((item) =>
            item.productId === productId && item.color === color ? { ...item, quantity } : item,
          ),
    );
  }, []);

  const removeItem = useCallback((productId: string, color: string) => {
    setItems((current) => current.filter((item) => item.productId !== productId || item.color !== color));
  }, []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((total, item) => total + item.quantity, 0),
      note,
      isOpen,
      setIsOpen,
      setNote,
      addItem,
      updateQuantity,
      removeItem,
    }),
    [items, note, isOpen, addItem, updateQuantity, removeItem],
  );

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}

export function useSelection() {
  const context = useContext(SelectionContext);
  if (!context) throw new Error("useSelection doit être utilisé dans SelectionProvider");
  return context;
}