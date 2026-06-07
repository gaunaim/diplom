import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);

  // Загружаем из localStorage при старте
  useEffect(() => {
    const saved = localStorage.getItem('emonia_cart');
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch {
        setItems([]);
      }
    }
  }, []);

  // Сохраняем в localStorage при каждом изменении
  useEffect(() => {
    localStorage.setItem('emonia_cart', JSON.stringify(items));
  }, [items]);

  // Добавить товар
  const addItem = (item) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  // Удалить товар
  const removeItem = (id) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  // Изменить количество
  const updateQuantity = (id, qty) => {
    if (qty < 1) return;
    setItems(prev => prev.map(i => i.id === id ? { ...i, quantity: qty } : i));
  };

  // Очистить корзину
  const clearCart = () => {
    setItems([]);
  };

  // Сумма
  const total = items.reduce((sum, i) => sum + Number(i.salary || 0) * (i.quantity || 1), 0);

  // Количество товаров
  const count = items.reduce((sum, i) => sum + (i.quantity || 1), 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
};