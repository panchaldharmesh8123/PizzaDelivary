import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const stored = localStorage.getItem('slicehaven_cart');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('slicehaven_cart', JSON.stringify(cart));
    } catch (err) {
      console.error('Failed to persist cart:', err);
    }
  }, [cart]);

  // Add Item to Cart
  const addToCart = (item) => {
    setCart(prevCart => {
      // Check if identical item exists (for pre-made)
      if (!item.isCustom) {
        const existingIndex = prevCart.findIndex(i => !i.isCustom && (i.pizzaId === item.pizzaId || i._id === item._id || i.name === item.name));
        if (existingIndex > -1) {
          const updated = [...prevCart];
          updated[existingIndex].quantity += (item.quantity || 1);
          return updated;
        }
      }
      return [...prevCart, { ...item, quantity: item.quantity || 1, cartItemId: `c_${Date.now()}_${Math.random()}` }];
    });
  };

  // Remove from cart
  const removeFromCart = (index) => {
    setCart(prev => prev.filter((_, idx) => idx !== index));
  };

  // Update quantity
  const updateQuantity = (index, newQty) => {
    if (newQty <= 0) {
      removeFromCart(index);
      return;
    }
    setCart(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], quantity: newQty };
      return updated;
    });
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('slicehaven_cart');
  };

  // Calculations
  const itemCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const subtotal = cart.reduce((sum, item) => sum + ((Number(item.price) || 0) * (Number(item.quantity) || 1)), 0);
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const deliveryFee = subtotal > 499 || subtotal === 0 ? 0 : 40;
  const grandTotal = subtotal + tax + deliveryFee;

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      itemCount,
      subtotal,
      tax,
      deliveryFee,
      grandTotal
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
