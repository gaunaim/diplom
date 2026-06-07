import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useRef, useEffect } from 'react';
import '../styles/Style_header.css';

export default function Header() {
  const { user, admin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  // Закрыть при клике вне header
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        closeMenu();
      }
    };

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  return (
    <header className="header" ref={headerRef}>
      <section className="top-nav">
        <input
          id="menu-toggle"
          type="checkbox"
          checked={menuOpen}
          onChange={toggleMenu}
        />
        {/* Бургер-иконка и весь блок рядом с ней */}
        <label className="menu-button-container" htmlFor="menu-toggle" onClick={(e) => e.stopPropagation()}>
          <div className="menu-button"></div>
        </label>

        {/* Клик по header открывает/закрывает меню */}
        <div className="menu-touch-area" onClick={toggleMenu}></div>

        <ul className={`menu ${menuOpen ? 'active' : ''}`}>
          <Link className="inputMenu" to="/" onClick={closeMenu}>
            <div><div className="imgHeader"><img src="/Images/SiteSprite/home.png" />Главная</div></div>
          </Link>
          <Link className="inputMenu" to="/shop" onClick={closeMenu}>
            <div><div className="imgHeader"><img src="/Images/SiteSprite/shopping-cart.png" />Магазин</div></div>
          </Link>
          <Link className="inputMenu" to="/news" onClick={closeMenu}>
            <div><div className="imgHeader"><img src="/Images/SiteSprite/megaphone.png" />Новости</div></div>
          </Link>
          <Link className="inputMenu" to="/cart" onClick={closeMenu}>
            <div><div className="imgHeader"><img src="/Images/SiteSprite/shopping-bag.png" />Корзина</div></div>
          </Link>
          {user ? (
            <Link className="inputMenu" to="/profile" onClick={closeMenu}>
              <div><div className="imgHeader"><img src="/Images/SiteSprite/user.png" />Кабинет</div></div>
            </Link>
          ) : (
            <Link className="inputMenu" to="/login" onClick={closeMenu}>
              <div><div className="imgHeader"><img src="/Images/SiteSprite/home.png" />Вход</div></div>
            </Link>
          )}
          {admin && (
            <Link className="inputMenu" to="/admin" onClick={closeMenu}>
              <div>Адм.Панель</div>
            </Link>
          )}
        </ul>
      </section>
    </header>
  );
}