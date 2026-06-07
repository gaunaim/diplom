import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import '../styles/Style_basket.css';

export default function Cart() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  const loadCart = () => {
    fetch('/api/get-cart.php', { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        setItems(data.items || []);
        setTotal(data.total || 0);
      });
  };

  useEffect(() => { loadCart(); }, []);

  const removeItem = async (itemId, itemName) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await fetch(`/api/remove-from-cart.php?item_id=${itemId}`, { 
        credentials: 'include' 
      });
      setMessage(`${itemName} удалён из корзины!`);
      loadCart();
    } catch {
      setMessage('Ошибка при удалении');
    }
    setTimeout(() => setMessage(''), 2000);
  };

  const checkout = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!items.length) {
      setMessage('Корзина пуста!');
      setTimeout(() => setMessage(''), 2000);
      return;
    }
    if (!confirm(`Оформить заказ на $${total.toFixed(2)}?`)) return;

    try {
      const res = await fetch('/api/checkout.php', {
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();

      if (data.success) {
        setMessage(`Заказ оформлен! Новый баланс: $${data.newBalance}`);
        loadCart();
      } else {
        setMessage(data.error || 'Ошибка оформления');
      }
    } catch {
      setMessage('Ошибка сервера');
    }
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="cart-page">
      <Helmet>
      <title>Корзина — Эмония</title>
      <meta name="description" content="Ваша корзина покупок. Проверьте выбранные товары и оформите заказ." />
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
      {/* Сообщение */}
      {message && <div className="cart-message">{message}</div>}

      <div className="cart-container">
        
        {items.length > 0 ? (
          <>
            <div className="cart-list">
              {items.map(item => (
                <div className="cart-item-card" key={item.id}>
                  <div className="cart-item-image">
                    <img src={`/Images/Items/${item.image}`} alt={item.name} loading="lazy" />
                  </div>
                  <div className="cart-item-info">
                    <h3>{item.name}</h3>
                    <div className="cart-item-price">${Number(item.price).toFixed(2)}</div>
                    <div className="cart-item-quantity">x{item.quantity}</div>
                  </div>
                  <button
                    className="cart-remove-btn"
                    onClick={() => removeItem(item.id, item.name)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span>Общая сумма:</span>
                <span className="cart-total-amount">${total.toFixed(2)}</span>
              </div>
              <button className="cart-checkout-btn" onClick={checkout}>
                Оформить заказ
              </button>
            </div>
          </>
        ) : (
          <div className="cart-empty">
            <p>Ваша корзина пуста</p>
            <button className="cart-back-shop" onClick={() => navigate('/shop')}>
              Перейти в магазин
            </button>
          </div>
        )}
      </div>
    </div>
  );
}