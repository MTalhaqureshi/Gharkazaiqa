import { createContext, useContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const stored = localStorage.getItem('cartItems');
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed.filter(item => item && item.meal) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const stored = localStorage.getItem('appliedCoupon');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('cartItems', JSON.stringify(cartItems));
    } catch (err) {
      console.error('Failed to save cart to localStorage:', err);
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem('appliedCoupon', JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem('appliedCoupon');
      }
    } catch (err) {
      console.error('Failed to save coupon to localStorage:', err);
    }
  }, [appliedCoupon]);

  const addToCart = (meal) => {
    if (!meal) return;
    const mealId = meal._id || meal.id;
    if (!mealId) return;

    setCartItems((prev) => {
      const existIndex = prev.findIndex((x) => x.meal === mealId);
      if (existIndex > -1) {
        return prev.map((x, idx) =>
          idx === existIndex ? { ...x, quantity: (Number(x.quantity) || 1) + 1 } : x
        );
      }
      return [
        ...prev,
        {
          meal: mealId,
          title: meal.title || 'Special Dish',
          price: Number(meal.price) || 300,
          imageUrl: meal.imageUrl || '',
          quantity: 1
        }
      ];
    });
  };

  const updateQuantity = (id, quantity) => {
    const qty = Number(quantity);
    if (qty < 1) {
      removeFromCart(id);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.meal === id ? { ...item, quantity: qty } : item))
    );
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((x) => x.meal !== id));
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
    localStorage.removeItem('cartItems');
    localStorage.removeItem('appliedCoupon');
  };

  const applyCoupon = (couponData) => {
    setAppliedCoupon(couponData);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    localStorage.removeItem('appliedCoupon');
  };

  const totalItems = cartItems.reduce(
    (acc, item) => acc + (Number(item.quantity) || 0),
    0
  );

  const totalPrice = cartItems.reduce(
    (acc, item) => acc + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0
  );

  // Dynamic discount calculation based on current cart totalPrice
  let discountAmount = 0;
  if (appliedCoupon && totalPrice >= (appliedCoupon.minOrderAmount || 0)) {
    if (appliedCoupon.discountType === 'percentage') {
      discountAmount = Math.round((totalPrice * appliedCoupon.discountValue) / 100);
      if (appliedCoupon.maxDiscount && discountAmount > appliedCoupon.maxDiscount) {
        discountAmount = appliedCoupon.maxDiscount;
      }
    } else {
      discountAmount = Math.min(appliedCoupon.discountValue, totalPrice);
    }
  }

  const finalPrice = Math.max(0, totalPrice - discountAmount);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        totalPrice,
        appliedCoupon,
        discountAmount,
        finalPrice,
        applyCoupon,
        removeCoupon,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
