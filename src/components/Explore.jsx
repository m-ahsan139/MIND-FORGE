import { ArrowUpRight } from 'lucide-react'
import { EXAMPLES } from '../lib/examples.js'
import Reveal from './Reveal.jsx'

export default function Explore({ onUse }) {
  return (
    <section className="section" id="explore">
      <div className="wrap">
        <Reveal className="section-head">
          <h2>Explore</h2>
          <p>Ready-made starting points. Pick one to load it into the workspace, then make it yours.</p>
        </Reveal>
        <ul className="explore-list">
          {EXAMPLES.map((ex, i) => (
            <Reveal as="li" key={ex.title} delay={(i % 4) * 70}>
              <button type="button" className="explore-item" onClick={() => onUse(ex)}>
                <span className="ex-cat">{ex.category}</span>
                <span className="ex-title">{ex.title}</span>
                <span className="ex-blurb">{ex.blurb}</span>
                <span className="ex-meta">{ex.platform} · {ex.style}</span>
                <ArrowUpRight size={18} className="ex-arrow" aria-hidden="true" />
              </button>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
