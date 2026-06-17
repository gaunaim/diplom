import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Style_page_shop.css';

export default function Shop() {
  const [items, setItems] = useState([]);
  const [notification, setNotification] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('Всё');
  const [selectedSet, setSelectedSet] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [purchaseCooldowns, setPurchaseCooldowns] = useState({});
  const { user } = useAuth();
  const navigate = useNavigate();

  // Функция для проверки, содержит ли набор привилегию
  const kitContainsPrivilege = (composition) => {
    if (!composition || !Array.isArray(composition)) return false;
    return composition.some(item => item.category === 'privilege');
  };

  // Функция для получения состава набора из БД
  const getKitCompositionFromDB = (item) => {
    // Сначала проверяем kit_items (если есть)
    if (item.kit_items) {
      try {
        const parsed = typeof item.kit_items === 'string' 
          ? JSON.parse(item.kit_items) 
          : item.kit_items;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error('Ошибка парсинга kit_items:', e);
      }
    }
    
    // Если нет kit_items, проверяем game_tag (там может быть JSON)
    if (item.game_tag && item.game_tag.startsWith('[')) {
      try {
        const parsed = JSON.parse(item.game_tag);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error('Ошибка парсинга game_tag:', e);
      }
    }
    
    return [];
  };

  // Загрузка всех товаров при старте
  useEffect(() => {
    fetch('/api/get-items.php')
      .then(r => r.json())
      .then(data => {
        console.log('Данные с сервера:', data);
        const parsedData = data.map(item => {
          if (item.category === 'kit') {
            const composition = getKitCompositionFromDB(item);
            return { ...item, composition };
          }
          return item;
        });
        setItems(parsedData);
      })
      .catch(err => console.error('Ошибка загрузки товаров:', err));
  }, []);

  // Загрузка информации о кулдаунах пользователя
  useEffect(() => {
    if (user) {
      fetch('/api/get-user-purchases.php', { credentials: 'include' })
        .then(r => r.json())
        .then(data => {
          if (data.success) {
            setPurchaseCooldowns(data.cooldowns || {});
          }
        })
        .catch(err => console.error('Ошибка загрузки кулдаунов:', err));
    }
  }, [user]);

  // Фильтр по категории
  const handleCategoryClick = (cat) => {
    setSelectedCategory(cat);
    const url = cat === 'Всё'
      ? '/api/get-items.php'
      : `/api/get-items.php?category=${encodeURIComponent(cat)}`;
    fetch(url)
      .then(r => r.json())
      .then(data => {
        const parsedData = data.map(item => {
          if (item.category === 'kit') {
            const composition = getKitCompositionFromDB(item);
            return { ...item, composition };
          }
          return item;
        });
        setItems(parsedData);
      });
  };

  // Открыть детали набора
  const openSetDetails = (item) => {
    if (item.category === 'kit') {
      setSelectedSet(item);
      setShowModal(true);
    }
  };

  // Проверка, может ли пользователь купить товар
  const canPurchase = (item) => {
    if (!user) return true;

    // Косметика - только 1 раз навсегда
    if (item.category === 'cosmetic') {
      return !purchaseCooldowns[`cosmetic_${item.id}`];
    }

    // Привилегии - 30-дневный кулдаун
    if (item.category === 'privilege') {
      const lastPurchase = purchaseCooldowns[`privilege_${item.id}`];
      if (!lastPurchase) return true;
      const daysSincePurchase = (Date.now() - new Date(lastPurchase).getTime()) / (1000 * 60 * 60 * 24);
      return daysSincePurchase >= 30;
    }

    // Предметы (бустеры) - можно покупать сколько угодно раз
    if (item.category === 'items') {
      return true;
    }

    // Наборы
    if (item.category === 'kit') {
      if (item.composition) {
        const hasPrivilege = kitContainsPrivilege(item.composition);
        if (hasPrivilege) {
          // Если в наборе есть привилегия - проверяем кулдаун
          const privilegeName = item.composition.find(i => i.category === 'privilege')?.name;
          if (privilegeName) {
            for (const [key, value] of Object.entries(purchaseCooldowns)) {
              if (key.includes(privilegeName)) {
                const daysSincePurchase = (Date.now() - new Date(value).getTime()) / (1000 * 60 * 60 * 24);
                return daysSincePurchase >= 30;
              }
            }
          }
          return true;
        }
      }
      // Если в наборе нет привилегии - можно покупать сколько угодно
      return true;
    }

    return true;
  };

  // Получить сообщение о причине блокировки
  const getBlockReason = (item) => {
    if (!user) return 'Войдите в аккаунт';

    // Косметика
    if (item.category === 'cosmetic') {
      if (purchaseCooldowns[`cosmetic_${item.id}`]) return '✨ Эта косметика уже куплена навсегда';
      return null;
    }

    // Привилегии
    if (item.category === 'privilege') {
      const lastPurchase = purchaseCooldowns[`privilege_${item.id}`];
      if (lastPurchase) {
        const daysSincePurchase = (Date.now() - new Date(lastPurchase).getTime()) / (1000 * 60 * 60 * 24);
        const daysLeft = Math.ceil(30 - daysSincePurchase);
        if (daysLeft > 0) return `⏰ Привилегию можно купить через ${daysLeft} дн.`;
      }
      return null;
    }

    // Предметы - нет ограничений
    if (item.category === 'items') return null;
    
    // Наборы
    if (item.category === 'kit') {
      if (item.composition) {
        const hasPrivilege = kitContainsPrivilege(item.composition);
        if (hasPrivilege) {
          const privilegeName = item.composition.find(i => i.category === 'privilege')?.name;
          if (privilegeName) {
            for (const [key, value] of Object.entries(purchaseCooldowns)) {
              if (key.includes(privilegeName)) {
                const daysSincePurchase = (Date.now() - new Date(value).getTime()) / (1000 * 60 * 60 * 24);
                const daysLeft = Math.ceil(30 - daysSincePurchase);
                if (daysLeft > 0) return `⏰ В наборе есть привилегия, купить можно через ${daysLeft} дн.`;
              }
            }
          }
        }
      }
      return null;
    }

    return null;
  };

  // Добавить в корзину
  const addToCart = async (itemId, itemName, itemPrice, itemCategory, e) => {
    if (e) e.stopPropagation();
    
    if (!user) {
      navigate('/login');
      return;
    }

    // Проверка для наборов с привилегиями
    if (itemCategory === 'kit') {
      const kitItem = items.find(item => item.id === itemId);
      if (kitItem && kitItem.composition) {
        const hasPrivilege = kitContainsPrivilege(kitItem.composition);
        if (hasPrivilege) {
          // Проверяем через сервер, есть ли уже активная привилегия
          try {
            const checkRes = await fetch('/api/check-privilege.php', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                kit_id: itemId,
                kit_name: itemName 
              }),
              credentials: 'include'
            });
            const checkData = await checkRes.json();
            
            if (!checkData.success) {
              setNotification({ 
                name: itemName, 
                price: itemPrice, 
                text: checkData.error || 'Недоступно',
                icon: '❌'
              });
              setTimeout(() => setNotification(null), 3000);
              return;
            }
          } catch (error) {
            console.error('Error checking privilege:', error);
          }
        }
      }
    }

    // Создаем фейковый объект для проверки
    const fakeItem = { id: itemId, category: itemCategory };
    if (!canPurchase(fakeItem)) {
      const reason = getBlockReason(fakeItem);
      setNotification({ 
        name: itemName, 
        price: itemPrice, 
        text: reason || 'Недоступно',
        icon: '❌'
      });
      setTimeout(() => setNotification(null), 3000);
      return;
    }
    
    try {
      const res = await fetch('/api/add-to-cart.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_id: itemId }),
        credentials: 'include'
      });
      
      const data = await res.json();
      
      if (!data.success) {
        setNotification({ 
          name: itemName, 
          price: data.error || 'Ошибка', 
          text: 'Недоступно',
          icon: '⚠️'
        });
      } else if (data.alreadyInCart) {
        setNotification({ 
          name: itemName, 
          price: itemPrice, 
          text: 'Уже в корзине (1 шт.)',
          icon: '✅'
        });
      } else {
        setNotification({ 
          name: itemName, 
          price: itemPrice, 
          text: 'Добавлено в корзину',
          icon: '🛒'
        });
      }
      
      const timeout = data.success ? 2500 : 4000;
      setTimeout(() => {
        setNotification(null);
      }, timeout);
      
    } catch {
      setNotification({ name: 'Ошибка', price: 'Попробуйте снова', text: 'Ошибка', icon: '❌' });
      setTimeout(() => {
        setNotification(null);
      }, 2500);
    }
  };

  const isCardBlocked = (item) => {
    if (!user) return false;
    return !canPurchase(item);
  };

  return (
    <div className="shop-page">
      <Helmet>
        <title>Каталог товаров — Эмония</title>
        <meta name="description" content="Приобретите привилегии, украшения и сервисы для игрового сервера. Быстрая выдача, низкие цены." />
        <meta name="keywords" content="купить привилегию, украшения, сервисы" />
      </Helmet>
      
      {notification && (
        <div className="cart-notification">
          <div className="cart-notification-icon">{notification.icon}</div>
          <div className="cart-notification-text">
            <strong>{notification.text}</strong>
            <span>{notification.name} - {notification.price}</span>
          </div>
        </div>
      )}

      <div className="shop-categories">
        <div className="blockCategory">
          <button className="buttonCategory" onClick={() => handleCategoryClick('Всё')}>
            <img className="upImg" src="/Images/SiteSprite/Всё.png" alt="Всё" loading="lazy" />
          </button>
          <button className="buttonCategory" onClick={() => handleCategoryClick('kit')}>
            <img className="upImg" src="/Images/SiteSprite/Наборы.gif" alt="Кит" loading="lazy" />
          </button>
          <button className="buttonCategory" onClick={() => handleCategoryClick('cosmetic')}>
            <img className="upImg" src="/Images/SiteSprite/Привилегии.gif" alt="Привилегия" loading="lazy" />
          </button>
          <button className="buttonCategory" onClick={() => handleCategoryClick('items')}>
            <img className="upImg" src="/Images/SiteSprite/Расходники.png" alt="Предметы" loading="lazy" />
          </button>
          <button className="buttonCategory" onClick={() => handleCategoryClick('privilege')}>
            <img className="downImp" src="/Images/SiteSprite/Валюта.gif" alt="Валюта" loading="lazy" />
          </button>
        </div>
      </div>

      {selectedCategory && (
        <div className="shop-items-block">
          <div className="cards">
            {items.map(item => {
              const blocked = isCardBlocked(item);
              const blockReason = getBlockReason(item);
              
              return item.category === 'kit' ? (
                <div
                  className={`item-card kit-card ${blocked ? 'card-blocked' : ''}`}
                  key={item.id}
                  style={{
                    backgroundImage: `url(/Images/Items/${item.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    ...(blocked && { filter: 'grayscale(0.5)', opacity: 0.7 })
                  }}
                  onClick={() => !blocked && openSetDetails(item)}
                >
                  {blocked && (
                    <div className="blocked-overlay">
                      <span>{blockReason}</span>
                    </div>
                  )}
                  <div className="kit-badge">
                    <span className="kit-icon">📦 Набор</span>
                  </div>
                  <div className="item-card-image">
                    <p><span>${item.salary}</span></p>
                  </div>
                  <div className="item-card-info">
                    <h3>{item.name}</h3>
                  </div>
                </div>
              ) : (
                <button
                  className={`item-card ${blocked ? 'card-blocked' : ''}`}
                  key={item.id}
                  style={{
                    backgroundImage: `url(/Images/Items/${item.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    ...(blocked && { filter: 'grayscale(0.5)', opacity: 0.7 })
                  }}
                  onClick={() => !blocked && addToCart(item.id, item.name, item.salary, item.category)}
                  disabled={blocked}
                >
                  {blocked && (
                    <div className="blocked-overlay">
                      <span>{blockReason}</span>
                    </div>
                  )}
                  <div className="item-card-image">
                    <p><span>${item.salary}</span></p>
                  </div>
                  <div className="item-card-info">
                    <h3>{item.name}</h3>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showModal && selectedSet && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedSet.name}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <div className="set-items-list">
              <h3>📦 В набор входит:</h3>
              <ul>
                {(selectedSet.composition || []).length > 0 ? (
                  (selectedSet.composition || []).map((item, idx) => (
                    <li key={idx}>
                      <div className="set-item">
                        <div className="set-item-info">
                          <span className="set-item-name">
                            {item.name}
                            {item.quantity > 1 && <span className="set-item-quantity"> x{item.quantity}</span>}
                          </span>
                          <span className="set-item-category">
                            {item.category === 'privilege' ? '👑 Привилегия' : 
                             item.category === 'cosmetic' ? '✨ Украшение' : 
                             item.category === 'items' ? '📦 Предмет' : '📦 Другое'}
                          </span>
                        </div>
                        {item.price > 0 && (
                          <span className="set-item-price">${item.price}</span>
                        )}
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="no-items">
                    <p>Состав набора не найден в базе данных</p>
                    <p style={{fontSize: '12px', color: '#666'}}>
                      Проверьте поле game_tag или kit_items в таблице items
                    </p>
                  </li>
                )}
              </ul>
            </div>
            
            <div className="modal-footer">
              <button 
                className="modal-buy-btn"
                onClick={() => {
                  addToCart(selectedSet.id, selectedSet.name, selectedSet.salary, selectedSet.category);
                  setShowModal(false);
                }}
              >
                🛒 Купить набор за ${selectedSet.salary}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}