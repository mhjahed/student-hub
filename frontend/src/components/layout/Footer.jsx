import { Link } from 'react-router-dom';
import { FiGithub, FiTwitter, FiLinkedin, FiMail } from 'react-icons/fi';
import './Footer.scss';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__grid">
          {/* Brand */}
          <div className="footer__brand">
            <Link to="/" className="footer__logo">
              <span>🌍</span>
              <span>GlobalStudent</span>
            </Link>
            <p>
              Empowering international students to manage their finances, 
              find opportunities, and succeed abroad.
            </p>
            <div className="footer__social">
              <a href="#" aria-label="Twitter"><FiTwitter /></a>
              <a href="#" aria-label="LinkedIn"><FiLinkedin /></a>
              <a href="#" aria-label="GitHub"><FiGithub /></a>
              <a href="#" aria-label="Email"><FiMail /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer__links">
            <h4>Quick Links</h4>
            <Link to="/countries">Countries</Link>
            <Link to="/universities">Universities</Link>
            <Link to="/scholarships">Scholarships</Link>
            <Link to="/blogs">Blogs</Link>
          </div>

          {/* Resources */}
          <div className="footer__links">
            <h4>Resources</h4>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/support">Support</Link>
          </div>

          {/* Legal */}
          <div className="footer__links">
            <h4>Legal</h4>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/cookies">Cookie Policy</Link>
          </div>
        </div>

        <div className="footer__bottom">
          <p>&copy; {currentYear} Global Student Platform. All rights reserved.</p>
          <div className="footer__countries">
            <span>🇺🇸</span>
            <span>🇨🇦</span>
            <span>🇬🇧</span>
            <span>🇮🇪</span>
            <span>🇦🇺</span>
            <span>🇩🇰</span>
            <span>🇸🇪</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;