import Logo from './Logo.jsx'

export default function Footer({ onNavigate }) {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <Logo size={24} />
          <div>
            <p className="brand-name">MIND<span>FORGE</span></p>
            <p className="muted">Shape Ideas. Engineer Intelligence.</p>
          </div>
        </div>
        <nav className="footer-links" aria-label="Footer">
          {['workspace', 'explore', 'history'].map((id) => (
            <a key={id} href={`#${id}`} className="u-link" onClick={(e) => { e.preventDefault(); onNavigate(id) }}>
              {id[0].toUpperCase() + id.slice(1)}
            </a>
          ))}
        </nav>
        <p className="muted small">Runs entirely in your browser. No accounts, no API keys, no tracking.</p>
      </div>
    </footer>
  )
}
