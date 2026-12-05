import { ArrowRight } from 'lucide-react'
import Magnetic from './Magnetic.jsx'

const LINES = [
  [['Your', 0], ['ideas', 1], ['deserve', 2]],
  [['better', 3], ['instructions.', 4]],
]
const ANATOMY = ['Expert role', 'Objective', 'Context', 'Step-by-step', 'Constraints', 'Output format']

export default function Hero({ onStart }) {
  return (
    <section className="hero" id="top">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="eyebrow enter" style={{ '--d': '120ms' }}>
            <span className="dot" /> YOUR PERSONAL PROMPT WORKSPACE
          </p>
          <h1 className="hero-title" aria-label="Your ideas deserve better instructions.">
            {LINES.map((line, li) => (
              <span className="line" key={li} aria-hidden="true">
                {line.map(([word, i]) => {
                  const accent = word === 'instructions.'
                  return (
                    <span className="word-mask" key={word}>
                      <span className={`word ${accent ? 'accent' : ''}`} style={{ '--w': i }}>{word}</span>
                    </span>
                  )
                })}
              </span>
            ))}
          </h1>
          <p className="hero-sub enter" style={{ '--d': '650ms' }}>
            Turn simple thoughts into powerful AI prompts. Think clearly, communicate better, get better results.
          </p>
          <div className="hero-cta enter" style={{ '--d': '800ms' }}>
            <Magnetic className="btn btn-primary btn-lg" onClick={onStart}>
              Start Creating <ArrowRight size={18} className="arrow" />
            </Magnetic>
            <span className="hero-note">Free. Runs in your browser. No sign-up.</span>
          </div>
        </div>

        <aside className="anatomy enter" style={{ '--d': '900ms' }} aria-label="What a forged prompt contains">
          <div className="anatomy-in">
            <span className="anatomy-k">idea</span>
            <p>“a website for my clothing shop”</p>
          </div>
          <div className="anatomy-spark" aria-hidden="true"><span /></div>
          <ol className="anatomy-out">
            {ANATOMY.map((a, i) => (
              <li key={a} style={{ '--i': i }}>
                <span className="tick" />
                {a}
              </li>
            ))}
          </ol>
          <p className="anatomy-foot">Tuned for ChatGPT, Claude, Gemini or any model.</p>
        </aside>
      </div>
    </section>
  )
}
