import '../styles/Style_footer.css';
export default function Footer() {
  return (
    <footer>
      <div className="footer-items">
        <div className="footer-corp">
          <span className="text-footer footer-header">© Emonia 2026</span>
        </div>
        <div className="footer-info">
          <span className="payment-processing text-footer">
            СТУДЕНТ ЛУКЬЯНОВ ДМИТРИЙ АНДРЕЕВИЧ<br />Developer
          </span>
          <div className="footer-politics">
            <a href="#" className="text-footer link">Пользовательское соглашение</a>
            <a href="#" className="text-footer link">Политика конфиденциальности</a>
            <a href="#" className="text-footer link">Контакты</a>
          </div>
        </div>
      </div>
    </footer>
  );
}