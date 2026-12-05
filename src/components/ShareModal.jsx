import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import { getAppUrl } from '../core/utils.js';

export default function ShareModal({ onClose }) {
  const [copyStatus, setCopyStatus] = useState('');
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const url = getAppUrl(window.location);

  useEffect(() => {
    closeRef.current.focus();
  }, []);

  const handleKeyDown = (e) => {
    // Keep the app shortcuts (R, F, T) from acting behind the dialog
    e.stopPropagation();

    if (e.key === 'Escape') {
      onClose();
      return;
    }

    if (e.key === 'Tab') {
      const buttons = dialogRef.current.querySelectorAll('button');
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopyStatus('Lien copié !');
    } catch {
      setCopyStatus('Copie impossible, sélectionnez le lien ci-dessus.');
    }
  };

  return createPortal(
    <div className="share-overlay" onClick={(e) => e.target === e.currentTarget && onClose()} onKeyDown={handleKeyDown}>
      <div
        className="share-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-title"
        ref={dialogRef}
        tabIndex={-1}
      >
        <button type="button" className="share-close" onClick={onClose} aria-label="Fermer" ref={closeRef}>
          ×
        </button>
        <h2 id="share-title">Partager l&apos;application</h2>
        <p className="share-hint">Scannez ce QR code pour ouvrir CryptoWatch.</p>
        <div className="share-qr">
          <QRCodeSVG value={url} size={220} marginSize={2} title="QR code vers CryptoWatch" />
        </div>
        <p className="share-url">{url}</p>
        <button type="button" className="share-copy" onClick={handleCopy}>
          Copier le lien
        </button>
        <p className="share-status" role="status">
          {copyStatus}
        </p>
      </div>
    </div>,
    document.body,
  );
}
