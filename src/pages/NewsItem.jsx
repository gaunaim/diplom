import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import '../styles/Style_newsitem.css';

export default function NewsItem() {
  const { id } = useParams();
  const [news, setNews] = useState(null);

  useEffect(() => {
    fetch(`/api/get-news-item.php?id=${id}`)
      .then(r => r.json())
      .then(setNews);
  }, [id]);

  if (!news) return <div>Загрузка...</div>;

  return (
    <>
    <Helmet>
      <title>Новости — Эмония</title>
      <meta name="description" content={news.content?.substring(0, 150) || "Читайте последние новости игрового сервера"} />
    </Helmet>
    <div className="news-item-page">
      {/* Изображение с затемнением */}
      <div className="blackOpacityImageDown">
        <div className="imagesBlock" style={{ 
          backgroundImage: `url('/Images/News/${news.image}')`,
        }}></div>
        {/* Текст поверх затемнения (опционально) */}
        <div className="imageOverlayText">
          <p className="news-date">{new Date(news.created_at).toLocaleString('ru-RU')}</p>
        </div>
      </div>

     
      <div className="news-full-content">
        <br /><br />
        <div className="infoContent">
        <h1>{news.title}
        <hr /></h1>{(news.full_content || news.content).split('\n').map((paragraph, index) => (<p key={index}>{paragraph}</p>))}
        <br /><br /><br /><hr />
        <Link to="/news" className="pageinbutton">Назад к новостям</Link></div>
      </div>
    </div>
    </>
  );
}