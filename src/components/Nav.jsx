import { useLayoutEffect, useRef, useState } from 'react'
import { Menu, Moon, Sun, X } from 'lucide-react'
import Logo from './Logo.jsx'

const LINKS = [
  { id: 'workspace', label: 'Workspace' },
  { id: 'explore', label: 'Explore' },
  { id: 'history', label: 'History' },
]

export default function Nav({ active, theme, onTheme, onNavigate, historyCount }) {
  const refs = useRef({})
  const listRef = useRef(null)
  const [bar, setBar] = useState(null)
  const [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[active]
      const box = listRef.current
      if (!el || !box) return setBar(null)
      const r = el.getBoundingClientRect()
      setBar({ x: r.left - box.getBoundingClientRect().left, w: r.width })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (listRef.current) ro.observe(listRef.current)
    return () => ro.disconnect()
  }, [active, historyCount])

  const go = (id) => {
    setOpen(false)
    onNavigate(id)
  }

  return (
    <header className={`nav ${open ? 'nav-open' : ''}`}>
      <div className="nav-inner">
        <a href="#top" className="brand stagger" style={{ '--i': 0 }} onClick={(e) => { e.preventDefault(); go('top') }}>
          <Logo />
          <span className="brand-name">MIND<span>FORGE</span></span>
        </a>

        <nav className="nav-links" aria-label="Main">
          <ul ref={listRef}>
            {LINKS.map((l, i) => (
              <li key={l.id} className="stagger" style={{ '--i': i + 1 }}>
                <a
                  href={`#${l.id}`}
                  ref={(el) => (refs.current[l.id] = el)}
                  className={active === l.id ? 'active' : ''}
                  aria-current={active === l.id ? 'true' : undefined}
                  onClick={(e) => { e.preventDefault(); go(l.id) }}
                >
                  {l.label}
                  {l.id === 'history' && historyCount > 0 && <span className="count">{historyCount}</span>}
                </a>
              </li>
            ))}
            <span
              className="nav-bar"
              aria-hidden="true"
              style={bar ? { transform: `translateX(${bar.x}px)`, width: bar.w, opacity: 1 } : { opacity: 0 }}
            />
          </ul>
        </nav>

        <div className="nav-actions stagger" style={{ '--i': 4 }}>
          <button
            type="button"
            className="icon-btn"
            onClick={onTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            <span key={theme} className="theme-icon">{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</span>
          </button>
          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        {LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`} className={active === l.id ? 'active' : ''} onClick={(e) => { e.preventDefault(); go(l.id) }}>
            {l.label}
            {l.id === 'history' && historyCount > 0 && <span className="count">{historyCount}</span>}
          </a>
        ))}
      </div>
    </header>
  )
}
