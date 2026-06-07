import '../styles/Style_base.css';
import { Helmet } from 'react-helmet-async';
export default function Home() {
  return (
    <>
    <Helmet>
        <title>Эмония — Интернет-магазин игровой атрибутики</title>
        <meta name="description" content="Магазин внутриигровых предметов, привилегий, валюты и наборов для сервера Minecraft. Покупайте киты, привилегии и предметы для игры." />
        <meta name="keywords" content="майнкрафт, магазин, привилегии, донат, киты, предметы, валюта" />
      </Helmet>
    <div className="Block1">
      
      <div className="LogoBlock">
        <div className="logo-items">
          <img className="fontLogoImg" src="/Images/Logo/logo2.svg" alt="Эмония" />
          <p className="text2">The Minecraft MMORPG</p>
        </div>
      </div>
    </div>
    </>
  );
}