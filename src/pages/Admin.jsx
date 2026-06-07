import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/Style_admin.css';

// ========== УПРАВЛЕНИЕ НОВОСТЯМИ ==========
function AdminNewsManager() {
  const [news, setNews] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/admin/news.php?action=list', { credentials: 'include' })
      .then(r => r.json()).then(setNews);
  }, []);

  const refresh = () => fetch('/api/admin/news.php?action=list', { credentials: 'include' }).then(r => r.json()).then(setNews);

  const addNews = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await fetch('/api/admin/news.php?action=add', { method: 'POST', body: fd, credentials: 'include' });
    const data = await res.json();
    if (data.success) {
      setMessage('✅ Новость добавлена!');
      setShowForm(false);
      refresh();
    } else {
      setMessage('❌ Ошибка: ' + (data.error || 'неизвестно'));
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const updateNews = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.append('id', editing.id);
    const res = await fetch('/api/admin/news.php?action=update', { method: 'POST', body: fd, credentials: 'include' });
    const data = await res.json();
    if (data.success) {
      setMessage('✅ Новость обновлена!');
      setEditing(null);
      refresh();
    } else {
      setMessage('❌ Ошибка: ' + (data.error || 'неизвестно'));
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const deleteNews = async (id) => {
    if (!confirm('Удалить новость?')) return;
    const fd = new FormData(); fd.append('id', id);
    await fetch('/api/admin/news.php?action=delete', { method: 'POST', body: fd, credentials: 'include' });
    setMessage('🗑️ Новость удалена');
    setTimeout(() => setMessage(''), 3000);
    refresh();
  };

  return (
    <div>
      {message && <div className="admin-message">{message}</div>}
      <div className="admin-header">
        <h3>Список новостей</h3>
        <button onClick={() => setShowForm(!showForm)}>＋ Добавить новость</button>
      </div>

      {showForm && (
        <form className="admin-form" onSubmit={addNews}>
          <input name="title" placeholder="Заголовок" required />
          <textarea name="content" placeholder="Краткий текст (для карточки)" required />
          <textarea name="full_content" placeholder="Полный текст (для страницы новости)" required />
          <input name="image" type="file" />
          <button type="submit">Добавить</button>
        </form>
      )}

      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Редактировать новость</h3>
            <form onSubmit={updateNews}>
              <input name="title" defaultValue={editing.title} required />
              <textarea name="content" defaultValue={editing.content} required />
              <textarea name="full_content" defaultValue={editing.full_content || ''} required />
              <input name="image" type="file" />
              <button type="submit">💾 Сохранить</button>
            </form>
            <button className="btn-close" onClick={() => setEditing(null)}>Закрыть</button>
          </div>
        </div>
      )}

      <div className="admin-list">
        <div className="admin-list-row admin-list-head">
          <div>Заголовок</div><div>Дата</div><div>Действия</div>
        </div>
        {news.map(item => (
          <div key={item.id} className="admin-list-row">
            <div>{item.title}</div>
            <div>{new Date(item.created_at).toLocaleString('ru-RU')}</div>
            <div className="admin-actions">
              <button className="btn-edit" onClick={() => setEditing(item)}>✏️</button>
              <button className="btn-delete" onClick={() => deleteNews(item.id)}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ========== УПРАВЛЕНИЕ ТВОРЧЕСТВОМ ==========
function AdminCreationsManager() {
  const [creations, setCreations] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/admin/creations.php?action=list', { credentials: 'include' })
      .then(r => r.json()).then(setCreations);
  }, []);

  const refresh = () => fetch('/api/admin/creations.php?action=list', { credentials: 'include' }).then(r => r.json()).then(setCreations);

  const addCreation = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await fetch('/api/admin/creations.php?action=add', { method: 'POST', body: fd, credentials: 'include' });
    const data = await res.json();
    if (data.success) {
      setMessage('✅ Видео добавлено!');
      setShowForm(false);
      refresh();
    } else {
      setMessage('❌ Ошибка: ' + (data.error || 'неизвестно'));
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const updateCreation = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.append('id', editing.id);
    const res = await fetch('/api/admin/creations.php?action=update', { method: 'POST', body: fd, credentials: 'include' });
    const data = await res.json();
    if (data.success) {
      setMessage('✅ Видео обновлено!');
      setEditing(null);
      refresh();
    } else {
      setMessage('❌ Ошибка: ' + (data.error || 'неизвестно'));
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const deleteCreation = async (id) => {
    if (!confirm('Удалить видео?')) return;
    const fd = new FormData(); fd.append('id', id);
    await fetch('/api/admin/creations.php?action=delete', { method: 'POST', body: fd, credentials: 'include' });
    setMessage('🗑️ Видео удалено');
    setTimeout(() => setMessage(''), 3000);
    refresh();
  };

  return (
    <div>
      {message && <div className="admin-message">{message}</div>}
      <div className="admin-header">
        <h3>Видео творчества</h3>
        <button onClick={() => setShowForm(!showForm)}>＋ Добавить видео</button>
      </div>

      {showForm && (
        <form className="admin-form" onSubmit={addCreation}>
          <input name="title" placeholder="Название видео" required />
          <input name="url" placeholder="Ссылка (embed)" required />
          <input name="author" placeholder="Автор" required />
          <button type="submit">Добавить</button>
        </form>
      )}

      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Редактировать видео</h3>
            <form onSubmit={updateCreation}>
              <input name="title" defaultValue={editing.title} required />
              <input name="url" defaultValue={editing.url} required />
              <input name="author" defaultValue={editing.author} required />
              <button type="submit">💾 Сохранить</button>
            </form>
            <button className="btn-close" onClick={() => setEditing(null)}>Закрыть</button>
          </div>
        </div>
      )}

      <div className="admin-list">
        <div className="admin-list-row admin-list-head">
          <div>Название</div><div>Автор</div><div>Действия</div>
        </div>
        {creations.map(item => (
          <div key={item.id} className="admin-list-row">
            <div>{item.title}</div>
            <div>{item.author}</div>
            <div className="admin-actions">
              <button className="btn-edit" onClick={() => setEditing(item)}>✏️</button>
              <button className="btn-delete" onClick={() => deleteCreation(item.id)}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ========== ГЛАВНЫЙ КОМПОНЕНТ ==========
export default function Admin() {
  const { user } = useAuth();
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [modal, setModal] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [message, setMessage] = useState('');

  const [searchItem, setSearchItem] = useState('');
  const [searchUser, setSearchUser] = useState('');
  const [searchOrder, setSearchOrder] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const [kitItems, setKitItems] = useState([{ name: '', quantity: 1, category: 'items', price: 0, game_tag: '' }]);
  const [kitTotalPrice, setKitTotalPrice] = useState(0);

  useEffect(() => {
    const total = kitItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setKitTotalPrice(total);
  }, [kitItems]);

  useEffect(() => {
    if (tab === 'dashboard') fetch('/api/admin/dashboard.php', { credentials: 'include' }).then(r => r.json()).then(setStats);
    if (tab === 'items') fetch('/api/admin/items.php?action=list', { credentials: 'include' }).then(r => r.json()).then(setItems);
    if (tab === 'users') fetch('/api/admin/users.php?action=list', { credentials: 'include' }).then(r => r.json()).then(setUsers);
    if (tab === 'orders') fetch('/api/admin/get-orders.php', { credentials: 'include' }).then(r => r.json()).then(setOrders);
  }, [tab]);

  const refreshItems = () => fetch('/api/admin/items.php?action=list', { credentials: 'include' }).then(r => r.json()).then(setItems);
  const refreshUsers = () => fetch('/api/admin/users.php?action=list', { credentials: 'include' }).then(r => r.json()).then(setUsers);

  const deleteItem = async (id) => {
    if (!confirm('Удалить товар?')) return;
    const f = new FormData(); f.append('id', id);
    await fetch('/api/admin/items.php?action=delete', { method: 'POST', body: f, credentials: 'include' });
    setMessage('🗑️ Товар удалён');
    setTimeout(() => setMessage(''), 3000);
    refreshItems();
  };

  const deleteUser = async (id) => {
    if (!confirm('Удалить пользователя?')) return;
    const f = new FormData(); f.append('id', id);
    await fetch('/api/admin/users.php?action=delete', { method: 'POST', body: f, credentials: 'include' });
    setMessage('🗑️ Пользователь удалён');
    setTimeout(() => setMessage(''), 3000);
    refreshUsers();
  };

  const updateItem = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.append('id', modal.data.id);
    await fetch('/api/admin/items.php?action=update', { method: 'POST', body: fd, credentials: 'include' });
    setModal(null);
    setMessage('✅ Товар обновлён');
    setTimeout(() => setMessage(''), 3000);
    refreshItems();
  };

  const updateUser = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.append('id', modal.data.id);
    await fetch('/api/admin/users.php?action=update', { method: 'POST', body: fd, credentials: 'include' });
    setModal(null);
    setMessage('✅ Пользователь обновлён');
    setTimeout(() => setMessage(''), 3000);
    refreshUsers();
  };

  const addItem = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const validItems = kitItems.filter(item => item.name.trim() !== '');
    if (validItems.length > 1) {
      const kitName = prompt('Название набора:', 'Новый набор');
      if (!kitName) return;
      fd.append('name', kitName);
      fd.append('category', 'kit');
      fd.append('is_kit', '1');
      fd.append('kit_items', JSON.stringify(validItems));
      fd.append('salary', kitTotalPrice);
    } else if (validItems.length === 1) {
      fd.append('name', validItems[0].name);
      fd.append('category', validItems[0].category);
      fd.append('salary', validItems[0].price);
      fd.append('game_tag', validItems[0].game_tag || '');
    } else {
      alert('Добавьте хотя бы один предмет!');
      return;
    }
    await fetch('/api/admin/items.php?action=add', { method: 'POST', body: fd, credentials: 'include' });
    setShowAddForm(false);
    setKitItems([{ name: '', quantity: 1, category: 'items', price: 0, game_tag: '' }]);
    setMessage('✅ Товар добавлен');
    setTimeout(() => setMessage(''), 3000);
    refreshItems();
  };

  const filteredItems = items.filter(i => i.name.toLowerCase().includes(searchItem.toLowerCase()) || (i.category && i.category.toLowerCase().includes(searchItem.toLowerCase())));
  const filteredUsers = users.filter(u => u.login.toLowerCase().includes(searchUser.toLowerCase()) || u.email.toLowerCase().includes(searchUser.toLowerCase()));
  const filteredOrders = orders.filter(o => {
    const ms = String(o.id).includes(searchOrder) || String(o.user_id).includes(searchOrder);
    const mst = filterStatus === 'all' || (filterStatus === 'delivered' && o.delivered == 1) || (filterStatus === 'pending' && o.delivered == 0);
    return ms && mst;
  });

  const getCategoryDisplay = (cat) => {
    switch(cat) {
      case 'items': return 'Предметы';
      case 'privilege': return 'Привилегия';
      case 'cosmetic': return 'Косметика';
      case 'kit': return 'Кит';
      default: return cat || '-';
    }
  };

  return (
    <>
    <Helmet>
      <title>Админ-панель — Эмония</title>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
    <div className="admin-page">
      <aside className="admin-sidebar">
        <h3>Админ-панель</h3>
        <nav>
          <button className={tab === 'dashboard' ? 'active' : ''} onClick={() => setTab('dashboard')}>📊 Дашборд</button>
          <button className={tab === 'items' ? 'active' : ''} onClick={() => setTab('items')}>🛍️ Товары</button>
          <button className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}>👥 Пользователи</button>
          <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>📦 Покупки</button>
          <button className={tab === 'news' ? 'active' : ''} onClick={() => setTab('news')}>📰 Новости</button>
          <button className={tab === 'creations' ? 'active' : ''} onClick={() => setTab('creations')}>🎬 Творчество</button>
        </nav>
      </aside>

      <main className="admin-content">
        {message && <div className="admin-message">{message}</div>}

        {tab === 'dashboard' && (
          <>
            <h2>Дашборд</h2>
            <div className="admin-cards">
              <div className="admin-card"><h3>{stats.itemsCount ?? items.length}</h3><p>Товаров</p></div>
              <div className="admin-card"><h3>{stats.usersCount ?? users.length}</h3><p>Пользователей</p></div>
              <div className="admin-card"><h3>{stats.ordersCount ?? orders.length}</h3><p>Заказов</p></div>
              <div className="admin-card"><h3>${stats.totalRevenue || 0}</h3><p>Выручка</p></div>
            </div>
          </>
        )}

        {tab === 'items' && (
          <>
            <div className="admin-header">
              <h2>Товары</h2>
              <button onClick={() => { setShowAddForm(!showAddForm); if (!showAddForm) setKitItems([{ name: '', quantity: 1, category: 'items', price: 0, game_tag: '' }]); }}>＋ Добавить товар</button>
            </div>
            <input className="admin-filter" type="text" placeholder="🔍 Поиск..." value={searchItem} onChange={(e) => setSearchItem(e.target.value)} />
            {showAddForm && (
              <form className="admin-form" onSubmit={addItem}>
                <div className="items-list-container">
                  <div className="items-list-header">
                    <h4>📦 Предметы в наборе</h4>
                    <button type="button" className="add-item-button" onClick={() => setKitItems([...kitItems, { name: '', quantity: 1, category: 'items', price: 0, game_tag: '' }])}>＋ Предмет</button>
                  </div>
                  {kitItems.map((item, index) => (
                    <div key={index} className="item-row">
                      <input type="text" placeholder="Название" value={item.name} onChange={(e) => { const n = [...kitItems]; n[index].name = e.target.value; setKitItems(n); }} required />
                      <select value={item.category} onChange={(e) => { const n = [...kitItems]; n[index].category = e.target.value; setKitItems(n); }}>
                        <option value="items">Предметы</option>
                        <option value="privilege">Привилегия</option>
                        <option value="cosmetic">Косметика</option>
                      </select>
                      <input type="number" placeholder="Цена" value={item.price} onChange={(e) => { const n = [...kitItems]; n[index].price = parseFloat(e.target.value) || 0; setKitItems(n); }} />
                      <input type="number" placeholder="Кол-во" value={item.quantity} onChange={(e) => { const n = [...kitItems]; n[index].quantity = parseInt(e.target.value) || 1; setKitItems(n); }} />
                      <input type="text" placeholder="Game tag" value={item.game_tag} onChange={(e) => { const n = [...kitItems]; n[index].game_tag = e.target.value; setKitItems(n); }} />
                      {kitItems.length > 1 && <button type="button" className="remove-item-button" onClick={() => { const n = kitItems.filter((_, i) => i !== index); setKitItems(n.length ? n : [{ name: '', quantity: 1, category: 'items', price: 0, game_tag: '' }]); }}>✕</button>}
                    </div>
                  ))}
                </div>
                <input name="description" type="text" placeholder="Описание" />
                <input name="image" type="file" />
                <button type="submit">Добавить</button>
              </form>
            )}
            <div className="admin-list">
              <div className="admin-list-row admin-list-head"><div>Название</div><div>Категория</div><div>Цена</div><div>Действия</div></div>
              {filteredItems.map(item => (
                <div key={item.id} className="admin-list-row">
                  <div>{item.name}</div>
                  <div>{getCategoryDisplay(item.category)}</div>
                  <div>${item.salary}</div>
                  <div className="admin-actions">
                    <button className="btn-edit" onClick={() => setModal({ type: 'item', data: item })}>✏️</button>
                    <button className="btn-delete" onClick={() => deleteItem(item.id)}>🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'users' && (
          <>
            <h2>Пользователи</h2>
            <input className="admin-filter" type="text" placeholder="🔍 Поиск..." value={searchUser} onChange={(e) => setSearchUser(e.target.value)} />
            <div className="admin-list">
              <div className="admin-list-row admin-list-head"><div>Логин</div><div>Email</div><div>Статус</div><div>Баланс</div><div>Действия</div></div>
              {filteredUsers.map(u => (
                <div key={u.id} className="admin-list-row">
                  <div>{u.login}</div><div>{u.email}</div><div className={u.status === 'admin' ? 'text-danger' : 'text-success'}>◆ {u.status}</div><div>${u.salary}</div>
                  <div className="admin-actions">
                    <button className="btn-edit" onClick={() => setModal({ type: 'user', data: u })}>✏️</button>
                    <button className="btn-delete" onClick={() => deleteUser(u.id)}>🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'orders' && (
          <>
            <h2>📦 Покупки</h2>
            <div className="admin-filters">
              <input className="admin-filter" type="text" placeholder="🔍 Поиск по ID..." value={searchOrder} onChange={(e) => setSearchOrder(e.target.value)} />
              <select className="admin-filter" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="all">Все</option><option value="delivered">✅ Доставленные</option><option value="pending">⏳ В обработке</option>
              </select>
            </div>
            <div className="admin-orders">
              {filteredOrders.map(order => (
                <div key={order.id} className="order-row">
                  <div className="order-header">
                    <span>Заказ #{order.id}</span>
                    <span className="order-total">${order.total_amount}</span>
                    <span>{order.purchase_date}</span>
                    <span className={order.delivered == 1 ? 'text-success' : 'text-danger'}>{order.delivered == 1 ? '✅ Доставлен' : '⏳ В обработке'}</span>
                  </div>
                  <div className="order-items">
                    {JSON.parse(order.items || '[]').map((item, j) => (
                      <span key={j} className="order-item-tag">{item.name} ×{item.quantity}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'news' && <AdminNewsManager />}
        {tab === 'creations' && <AdminCreationsManager />}
      </main>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>{modal.type === 'item' ? 'Редактировать товар' : 'Редактировать пользователя'}</h3>
            {modal.type === 'item' && (
              <form onSubmit={updateItem}>
                <input name="name" defaultValue={modal.data.name} required />
                <select name="category" defaultValue={modal.data.category}>
                  <option value="items">Предметы</option>
                  <option value="privilege">Привилегия</option>
                  <option value="cosmetic">Косметика</option>
                  <option value="kit">Кит</option>
                </select>
                <input name="description" defaultValue={modal.data.description || ''} />
                <input name="salary" type="number" defaultValue={modal.data.salary} required />
                <input name="game_tag" defaultValue={modal.data.game_tag || ''} />
                <input name="image" type="file" />
                <button type="submit">💾 Сохранить</button>
              </form>
            )}
            {modal.type === 'user' && (
              <form onSubmit={updateUser}>
                <input name="login" defaultValue={modal.data.login} required />
                <input name="email" defaultValue={modal.data.email} required />
                <select name="status" defaultValue={modal.data.status}><option value="user">Пользователь</option><option value="admin">Админ</option></select>
                <input name="salary" type="number" defaultValue={modal.data.salary} />
                <button type="submit">💾 Сохранить</button>
              </form>
            )}
            <button className="btn-close" onClick={() => setModal(null)}>Закрыть</button>
          </div>
        </div>
      )}
    </div>
    </>
  );
}