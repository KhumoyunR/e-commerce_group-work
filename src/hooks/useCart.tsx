import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface CartItem {
  listingId: string;
  title: string;
  price: number;
  quantity: number;
  image: string;
  sellerId: string;
  stockQuantity: number;
}

export const useCart = () => {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    // Load cart from localStorage
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setItems(JSON.parse(savedCart));
    }
  }, []);

  useEffect(() => {
    // Save cart to localStorage whenever it changes
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  const addToCart = (item: CartItem) => {
    setItems((currentItems) => {
      const existingItem = currentItems.find(
        (i) => i.listingId === item.listingId
      );

      if (existingItem) {
        return currentItems.map((i) =>
          i.listingId === item.listingId
            ? { ...i, quantity: Math.min(i.quantity + 1, item.stockQuantity) }
            : i
        );
      }

      return [...currentItems, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (listingId: string) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.listingId !== listingId)
    );
  };

  const updateQuantity = (listingId: string, quantity: number) => {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.listingId === listingId
          ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stockQuantity)) }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    total,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
  };
};
