"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  parseQuoteCartJson,
  QUOTE_CART_STORAGE_KEY,
  removeQuoteCartItem,
  updateQuoteCartItemQty,
  upsertQuoteCartItem,
  type QuoteCartItem,
} from "@/lib/quote-cart";

type QuoteCartInput = Omit<QuoteCartItem, "key" | "quantity"> & { quantity?: number };

type QuoteCartContextValue = {
  items: QuoteCartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (item: QuoteCartInput) => void;
  updateQty: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const QuoteCartContext = createContext<QuoteCartContextValue | null>(null);

export function QuoteCartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<QuoteCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      setItems(parseQuoteCartJson(window.localStorage.getItem(QUOTE_CART_STORAGE_KEY)));
    } catch {
      // دسترسی به localStorage ممکن است محدود باشد
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(QUOTE_CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // خطای سهمیه یا حریم خصوصی مرورگر نادیده گرفته می‌شود
    }
  }, [items, hydrated]);

  const addItem = useCallback((incoming: QuoteCartInput) => {
    setItems((prev) => upsertQuoteCartItem(prev, incoming));
  }, []);

  const updateQty = useCallback((key: string, quantity: number) => {
    setItems((prev) => updateQuoteCartItemQty(prev, key, quantity));
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => removeQuoteCartItem(prev, key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<QuoteCartContextValue>(
    () => ({ items, isOpen, setIsOpen, addItem, updateQty, removeItem, clearCart }),
    [items, isOpen, addItem, updateQty, removeItem, clearCart],
  );

  return <QuoteCartContext.Provider value={value}>{children}</QuoteCartContext.Provider>;
}

const EMPTY_CONTEXT: QuoteCartContextValue = {
  items: [],
  isOpen: false,
  setIsOpen: () => {},
  addItem: () => {},
  updateQty: () => {},
  removeItem: () => {},
  clearCart: () => {},
};

export function useQuoteCart(): QuoteCartContextValue {
  return useContext(QuoteCartContext) ?? EMPTY_CONTEXT;
}
