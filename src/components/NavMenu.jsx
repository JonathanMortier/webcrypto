import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ShareModal from './ShareModal.jsx';

export default function NavMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const menuRef = useRef(null);
  const menuButtonRef = useRef(null);
  const location = useLocation();

  const close = useCallback(() => setIsOpen(false), []);

  const openShare = () => {
    close();
    setIsSharing(true);
  };

  const closeShare = () => {
    setIsSharing(false);
    menuButtonRef.current.focus();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        close();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen, close]);

  return (
    <div className="nav-menu" ref={menuRef}>
      <button
        className={`hamburger-btn ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Menu"
        ref={menuButtonRef}
      >
        <span />
        <span />
        <span />
      </button>

      {isOpen && (
        <nav className="nav-dropdown">
          <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`} onClick={close}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
            CryptoWatch
          </Link>
          <Link to="/bourse" className={`nav-item ${location.pathname === '/bourse' ? 'active' : ''}`} onClick={close}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="3" y1="9" x2="21" y2="9" />
              <line x1="9" y1="21" x2="9" y2="9" />
            </svg>
            Bourse
          </Link>
          <button type="button" className="nav-item" onClick={openShare}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <path d="M14 14h3v3h-3zM20 14h1M14 20h1M18 18h3v3h-3z" />
            </svg>
            Partager (QR code)
          </button>
        </nav>
      )}

      {isSharing && <ShareModal onClose={closeShare} />}
    </div>
  );
}
