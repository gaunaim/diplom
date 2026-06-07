import { Helmet } from 'react-helmet-async';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Style_register.css';
export default function Register() {
  const [form, setForm] = useState({
    login: '',
    password: '',
    replayse_password: '',
    email: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, login: doLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.login || !form.password || !form.replayse_password || !form.email) {
      setError('Заполните все обязательные поля!');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('login', form.login);
      formData.append('password', form.password);
      formData.append('replayse_password', form.replayse_password);
      formData.append('email', form.email);

      const res = await fetch('/api/register.php', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      const data = await res.json();

      if (data.success) {
        await doLogin(form.login, form.password);
        navigate('/');
      } else {
        setError(data.error || 'Ошибка регистрации');
      }
    } catch (err) {
      setError('Ошибка соединения с сервером');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form">
      <Helmet>
      <title>Регистрация — Эмония</title>
      <meta name="description" content="Создайте аккаунт для покупки привилегий, предметов и валюты на сервере." />
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
      <h2>Регистрация</h2>
      <div className="block-bg-form">
        <div className="block-form">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login">Username:</label>
              <input
                type="text"
                className="text-form"
                id="login"
                name="login"
                placeholder=""
                required
                value={form.login}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password:</label>
              <input
                type="password"
                className="text-form"
                id="password"
                name="password"
                placeholder=""
                required
                value={form.password}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="replayse_password">Repeat Password:</label>
              <input
                type="password"
                className="text-form"
                id="replayse_password"
                name="replayse_password"
                placeholder=""
                required
                value={form.replayse_password}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email:</label>
              <input
                type="email"
                className="text-form"
                id="email"
                name="email"
                placeholder=""
                required
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group-2">
              <label>v12.2</label>
            </div>

            {error && (
              <div className="alert alert-danger" style={{ marginTop: '10px' }}>
                {error}
              </div>
            )}

            <input
              type="submit"
              className="text-form includion"
              value={loading ? 'Регистрация...' : 'Зарегистрироваться'}
              disabled={loading}
            />
          </form>

          <Link to="/login" >
            Назад
          </Link>
        </div>
      </div>
    </div>
  );
}