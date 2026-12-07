'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'watin_cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setItems(JSON.parse(stored));
    } catch (e) {
      console.error('Failed to load cart', e);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const addToCart = (product, color, size, quantity) => {
    setItems((prev) => {
      const existing = prev.find(
        (i) => i._id === product._id && i.color?.hex === color?.hex && i.size === size
      );

      if (existing) {
        return prev.map((i) =>
          i === existing ? { ...i, quantity: i.quantity + quantity } : i
        );
      }

      return [
        ...prev,
        {
          _id: product._id,
          title: product.title,
          image: product.images?.[0]?.url,
          price: product.price,
          color: color ? { name: color.name, hex: color.hex } : null,
          size: size || null,
          quantity,
        },
      ];
    });
  };

  const updateQuantity = (id, colorHex, size, newQty) => {
    if (newQty < 1) return;
    setItems((prev) =>
      prev.map((i) =>
        i._id === id && i.color?.hex === colorHex && i.size === size
          ? { ...i, quantity: newQty }
          : i
      )
    );
  };

  const removeItem = (id, colorHex, size) => {
    setItems((prev) =>
      prev.filter((i) => !(i._id === id && i.color?.hex === colorHex && i.size === size))
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, updateQuantity, removeItem, clearCart, totalItems, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);