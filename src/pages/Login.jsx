import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Style_entrance.css';
export default function Login() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, login: doLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!login || !password) {
      setError('Заполните все поля!');
      return;
    }
    setLoading(true);
    const result = await doLogin(login, password);
    setLoading(false);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || 'Ошибка входа');
    }
  };

  return (
    <div className="form">
      <Helmet>
      <title>Вход — Эмония</title>
      <meta name="description" content="Войдите в свой аккаунт для доступа к корзине, личному кабинету и покупкам." />
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
    <div className="form"></div>
      <div className="block-form">
        <h2>Авторизация</h2>
        <div className="block-bg-form">
          <div className="text-form">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="login">Username:</label>
                <input className="input-text-form text3" type="text" name="login" id="login"
                  value={login} onChange={(e) => setLogin(e.target.value)} required />
              </div>
              <div className="form-group">
                <label htmlFor="password">Password:</label>
                <input className="input-text-form text3" type="password" name="password" id="password"
                  value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <div className="form-group-0">
                <input type="checkbox" className="fan" />
                <label>Force Update</label>
              </div>
              <div className="form-group-2">
                <label>v12.2</label>
              </div>
              {error && <div className="alert alert-danger" style={{ marginTop: '10px' }}>{error}</div>}
              <div className="form-group-4">
                <input className="input-button" type="submit"
                  value={loading ? 'Загрузка...' : 'Enter Game'} disabled={loading} />
              </div>
            </form>
            <div className="form-group-3">
              <Link className="input-button-form" to="/register">Backup Manager</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}