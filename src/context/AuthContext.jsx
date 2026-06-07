import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null); // ← ОТДЕЛЬНО ДЛЯ АДМИНА
  const [loading, setLoading] = useState(true);

  // Проверяем сессию при загрузке
  useEffect(() => {
    fetch('/api/check-auth.php', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data && data.id) {
          setUser(data);
          // Если статус admin — сохраняем отдельно
          if (data.status === 'admin') {
            setAdmin(data);
          }
        }
      })
      .catch(err => console.error('Ошибка проверки:', err))
      .finally(() => setLoading(false));
  }, []);

  // Вход
  const login = async (login, password) => {
    const formData = new FormData();
    formData.append('login', login);
    formData.append('password', password);

    const res = await fetch('/api/login.php', {
      method: 'POST',
      body: formData,
      credentials: 'include'
    });
    const data = await res.json();

    if (data.success) {
      setUser(data.user);
      // Если админ — сохраняем и в admin
      if (data.user.status === 'admin') {
        setAdmin(data.user);
      }
    }
    return data;
  };

  // Выход
  const logout = async () => {
    await fetch('/api/logout.php', { credentials: 'include' });
    setUser(null);
    setAdmin(null); // ← очищаем и админа
  };

  // Обновить данные пользователя (например, после изменения профиля)
  const updateUser = (newData) => {
    setUser(prev => ({ ...prev, ...newData }));
    if (admin && newData.status === 'admin') {
      setAdmin(prev => ({ ...prev, ...newData }));
    }
  };

  const value = {
    user,      // обычный пользователь или админ
    setUser,   // вручную установить пользователя
    admin,     // null | объект админа (если залогинен админ)
    setAdmin,  // вручную установить админа
    login,     // функция входа
    logout,    // функция выхода
    loading,   // идёт загрузка?
    updateUser // обновить данные
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};