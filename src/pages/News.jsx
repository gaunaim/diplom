import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import '../styles/Style_news.css';

const ITEMS_PER_PAGE = 4;

export default function News() {
  const [news, setNews] = useState([]);
  const [creations, setCreations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    Promise.all([
      fetch('/api/get-news.php').then(r => r.json()),
      fetch('/api/get-creations.php').then(r => r.json())
    ])
      .then(([newsData, creationsData]) => {
        setNews(newsData);       // ← было newsData
        setCreations(creationsData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div>Загрузка...</div>;
  }

  const totalPages = Math.ceil(news.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentNews = news.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="news-page">
      <Helmet>
      <title>Новости — Эмония</title>
      <meta name="description" content="Актуальные новости, обновления и анонсы игрового сервера. Следите за событиями и акциями." />
      <meta name="keywords" content="новости сервера, обновления, анонсы, акции, события" />
    </Helmet>
      <div className="newBlock">
        <div className="newsServer">
          <h1>Последние новости</h1>
          {news.length === 0 ? (
            <p>Новостей пока нет</p>
          ) : (
            <div className="news-list">
              {currentNews.map(item => (
                <div key={item.id} className="news-card">
                  {item.image && <img className="imgNews" src={`/Images/News/${item.image}`} alt={item.title} />}
                  <br/><br />
                  <h2>{item.title}</h2>
                  <div className="news-content">{item.content}</div><br />
                  <p className="news-date">
                    <Link to={`/news/${item.id}`} className="pageinbutton2">Читать</Link>
                    {new Date(item.created_at).toLocaleString('ru-RU')}
                  </p>
                </div>
              ))}

              {totalPages > 0 && (
                <div className="pagination">
                  <div className="buttonPages">
                    <button className="pagination-btn" onClick={() => goToPage(1)} disabled={currentPage === 1}>&#60;&#60;</button>
                    <button className="pagination-btn" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>&#60;</button>
                  </div>
                  <div className="buttonPages">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button key={page} className={`pagination-btn ${page === currentPage ? 'active' : ''}`} onClick={() => goToPage(page)}>{page}</button>
                    ))}
                  </div>
                  <div className="buttonPages">
                    <button className="pagination-btn" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>&#62;</button>
                    <button className="pagination-btn" onClick={() => goToPage(totalPages)} disabled={currentPage === totalPages}>&#62;&#62;</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {creations.length > 0 && (
          <div className="creations-block">
            <h2>Творчество игроков</h2>
            <div className="creations">
              {creations.slice(0, 3).map(video => (
                <div key={video.id} className="creation-card">
                  <iframe className="videoCreators" src={video.url} title={video.title} allowFullScreen></iframe>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}