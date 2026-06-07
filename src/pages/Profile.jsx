import { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import '../styles/Style_profile.css';

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const canvasRef = useRef(null);
  const navigate = useNavigate();

  // ========== ЗАГРУЗКА ПРОФИЛЯ ==========
  useEffect(() => {
    fetch('/api/get-profile.php', { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        if (data.user) {
          setProfile(data.user);
          setHistory(data.history || []);
        }
      })
      .catch(error => {
        console.error('Profile load error:', error);
      });
  }, []);

  // ========== 3D СКИН ==========
  useEffect(() => {
    if (!profile || !canvasRef.current) return;

    let animationId;
    let currentModel = null;
    const canvas = canvasRef.current;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    camera.position.set(0, 0, 12);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, canvas });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    scene.add(new THREE.AmbientLight(0x404040, 50));
    const light = new THREE.PointLight(0xffffff, 1.2);
    light.position.set(0, -3, 7);
    scene.add(light);

    const modelPath = profile.skin_model_path || 'models/base_model.gltf';
    const fullPath = `/JS/3D/source/${modelPath}`;

    const loader = new GLTFLoader();
    loader.load(fullPath,
      (gltf) => {
        currentModel = gltf.scene;
        currentModel.position.set(0, -1, 6);
        currentModel.scale.set(1.2, 1.2, 1.2);
        scene.add(currentModel);
      },
      undefined,
      () => {
        loader.load('/JS/3D/source/models/base_model.gltf', (gltf) => {
          currentModel = gltf.scene;
          currentModel.position.set(0, -1, 6);
          currentModel.scale.set(1.2, 1.2, 1.2);
          scene.add(currentModel);
        });
      }
    );

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      if (currentModel) currentModel.rotation.y += 0.03;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      if (renderer) renderer.dispose();
    };
  }, [profile]);

  // ========== ПОПОЛНЕНИЕ БАЛАНСА ==========
  const addBalance = async () => {
    const amount = prompt('Сумма пополнения:');
    if (!amount || isNaN(amount)) return;

    try {
      const res = await fetch('/api/add-balance.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(amount) }),
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) {
        setProfile({ ...profile, salary: data.newBalance });
        setUser({ ...user, salary: data.newBalance });
        setMessage(`✅ Баланс пополнен на $${amount}!`);
      } else {
        setMessage('❌ ' + (data.error || 'Ошибка пополнения'));
      }
    } catch {
      setMessage('❌ Ошибка сервера');
    }
    setTimeout(() => setMessage(''), 3000);
  };

  // ========== ОБНОВЛЕНИЕ ПРОФИЛЯ ==========
  const updateProfile = async (e) => {
  e.preventDefault();
  
  const skinFile = e.target.skinfile?.files[0];
  if (skinFile && !skinFile.name.toLowerCase().endsWith('.png')) {
    setMessage('❌ Скин должен быть в формате PNG!');
    setTimeout(() => setMessage(''), 3000);
    return;
  }
  
  setIsUploading(true);
  setMessage('⏳ Загрузка...');
  
  const fd = new FormData(e.target);

  try {
    const res = await fetch('/api/update-profile.php', {
      method: 'POST', 
      body: fd, 
      credentials: 'include',
    });
    
    const data = await res.json();

    if (data.user) {
      setProfile(data.user);
      setUser(data.user);
      
      if (data.skin_uploaded) {
        setMessage('✅ Скин загружен!');
        // Принудительно обновляем 3D модель без перезагрузки страницы
        setTimeout(() => {
          // Обновляем состояние profile, чтобы перезапустить 3D сцену
          setProfile({ ...data.user });
        }, 500);
      } else {
        setMessage('✅ Профиль обновлён!');
      }
      
      setTimeout(() => setMessage(''), 3000);
    } else {
      setMessage('❌ ' + (data.error || 'Ошибка при обновлении'));
      setTimeout(() => setMessage(''), 3000);
    }
  } catch (error) {
    console.error('Update error:', error);
    setMessage('⚠️ Ошибка, но данные могли сохраниться');
    setTimeout(() => setMessage(''), 3000);
  } finally {
    setIsUploading(false);
  }
};

  // ========== ВЫХОД ==========
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!profile) {
    return (
      <div className="bgBlock">
        <p style={{ color: 'white', textAlign: 'center', padding: '100px' }}>Загрузка...</p>
      </div>
    );
  }

  return (
    <div className="bgBlock">
      <Helmet>
        <title>Личный кабинет — Эмония</title>
        <meta name="description" content="Управление профилем, балансом, скином и историей покупок." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      
      {message && <div className="cart-message">{message}</div>}

      <div className="defoultBlock">
        <div className="skinBlock">
          <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }}></canvas>
        </div>

        <div className="AllProfillBlock">
          <div className="profileHeaderBlock">
            <div className="profil-image">
              <img src={`/Images/Profile/${profile.image}`} alt="Аватар" />
            </div>
            <div className="welcomeTextBlock">
              <br /><br />
              <h2>Добро пожаловать: {profile.login}!</h2><br />
              <p>Баланс: {profile.salary}$
              <button onClick={addBalance} style={{
                marginTop: '10px', padding: '8px 20px',
                background: '#4CAF50', color: 'white',
                border: 'none', borderRadius: '6px', cursor: 'pointer'
              }}>
                Пополнить баланс
              </button></p>
            </div>
          </div>
          <div className="ofHr"><hr /></div>

          <div className="profileContentBlock">
            <div className="buttonsBlock">
              <form onSubmit={updateProfile}>
                <label className="file-label">
                  Изменить фото
                  <input className="file-hidden" type="file" name="myfile" accept="image/jpeg,image/png,image/gif" />
                </label>
                <label className="file-label">
                  Изменить скин
                  <input className="file-hidden" type="file" name="skinfile" accept="image/png" />
                </label>
                <button type="submit" className="file-label" style={{ border: 'none', cursor: 'pointer', width: '100%' }} disabled={isUploading}>
                  {isUploading ? 'Загрузка...' : 'Сохранить данные'}
                </button>
              </form>
              <button className="file-label-exit" onClick={handleLogout}>Выйти</button>
            </div>

            <div className="historyBlock">
              <div className="container">
                <p>История покупок</p>
                {history.length > 0 ? (
                  <div className="history-container">
                    {history.map((purchase, idx) => (
                      <div className="purchase-item" key={idx}>
                        <div className="purchase-header">
                          <span className="purchase-date">{new Date(purchase.purchase_date).toLocaleString('ru-RU')}</span>
                          <span className="purchase-total">Сумма: ${Number(purchase.total_amount).toFixed(2)}</span>
                        </div>
                        <div className="purchase-items">
                          {(typeof purchase.items === 'string' ? JSON.parse(purchase.items) : purchase.items).map((item, i) => (
                            <div className="item" key={i}>
                              <span className="item-name">{item.name}</span>
                              <span className="item-quantity">×{item.quantity}</span>
                              <span className="item-price">${(Number(item.price) * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>У вас пока нет покупок.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}