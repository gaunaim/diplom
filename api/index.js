const BASE = ''; // можно сменить на http://localhost:порт если бэкенд отдельно

export const api = {
  // Товары
  getCategories: () =>
    fetch(`${BASE}/api/get-categories.php`).then(r => r.json()),

  getItemsByCategory: (category) =>
    fetch(`${BASE}/api/get-items.php?category=${encodeURIComponent(category)}`).then(r => r.json()),

  // Корзина
  getCart: () =>
    fetch(`${BASE}/api/get-cart.php`, { credentials: 'include' }).then(r => r.json()),

  addToCart: (itemId) =>
    fetch(`${BASE}/api/add-to-cart.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ item_id: itemId }),
      credentials: 'include'
    }).then(r => r.json()),

  removeFromCart: (itemId) =>
    fetch(`${BASE}/api/remove-from-cart.php?item_id=${itemId}`, {
      credentials: 'include'
    }).then(r => r.json()),

  checkout: () =>
    fetch(`${BASE}/api/checkout.php`, {
      method: 'POST',
      credentials: 'include'
    }).then(r => r.json()),

  // Профиль
  getProfile: () =>
    fetch(`${BASE}/api/get-profile.php`, { credentials: 'include' }).then(r => r.json()),

  updateProfile: (formData) =>
    fetch(`${BASE}/api/update-profile.php`, {
      method: 'POST',
      body: formData,
      credentials: 'include'
    }).then(r => r.json()),

  // Админка
  addItem: (formData) =>
    fetch(`${BASE}/api/add-item.php`, {
      method: 'POST',
      body: formData,
      credentials: 'include'
    }).then(r => r.json()),
};