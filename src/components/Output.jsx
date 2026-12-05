import { useEffect, useRef, useState } from 'react'
import { BookmarkCheck, BookmarkPlus, Check, Copy, Eraser, FastForward, RefreshCw, WandSparkles } from 'lucide-react'
import { copyText } from '../lib/storage.js'

const STAGES = ['Reading your idea', 'Choosing an expert role', 'Structuring instructions', 'Tuning for the platform']

function Forging() {
  const [stage, setStage] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 260)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="forging" role="status">
      <div className="anvil" aria-hidden="true">
        <span className="ember e1" /><span className="ember e2" /><span className="ember e3" /><span className="ember e4" />
        <span className="core" />
      </div>
      <ul className="stages">
        {STAGES.map((s, i) => (
          <li key={s} className={i < stage ? 'done' : i === stage ? 'now' : ''}>{s}</li>
        ))}
      </ul>
      <div className="progress"><span /></div>
    </div>
  )
}

/* Typewriter reveal: eases over ~0.7–2.2s regardless of prompt length. */
function Typewriter({ text, onDone }) {
  const [shown, setShown] = useState(0)
  const ref = useRef(null)
  useEffect(() => {
    let raf = 0
    const total = text.length
    const duration = Math.min(2200, 700 + total * 0.6)
    const start = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration)
      setShown(Math.floor(total * (1 - Math.pow(1 - p, 1.6))))
      const el = ref.current
      if (el) el.scrollTop = el.scrollHeight
      if (p < 1) raf = requestAnimationFrame(tick)
      else onDone()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, onDone])
  return (
    <pre ref={ref} className="prompt-text typing">
      {text.slice(0, shown)}
      <span className="caret" aria-hidden="true" />
    </pre>
  )
}

export default function Output({ phase, result, text, setText, onRevealed, onRegenerate, onClear, onSave, saved, onExplore }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    const ok = await copyText(text)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    }
  }

  const ready = phase === 'done'
  const count = text.length
  const file = result ? `${result.meta.platform.toLowerCase()}-prompt.${result.meta.platform === 'Claude' ? 'xml' : 'md'}` : 'untitled.md'

  return (
    <div className={`output panel ${phase}`} aria-live="polite">
      <div className="editor-bar">
        <div className="dots" aria-hidden="true"><i /><i /><i /></div>
        <span className="file">{file}</span>
        {result && (
          <span className="tags">
            <span>{result.meta.category}</span>
            <span>{result.meta.style}</span>
          </span>
        )}
      </div>

      <div className="editor-body">
        {phase === 'idle' && (
          <div className="empty">
            <WandSparkles size={22} />
            <p className="empty-title">Your forged prompt appears here.</p>
            <p>Describe the goal on the left, pick a category, platform and style, then forge it. You will get a prompt with an expert role, objective, context, steps, constraints and an output format.</p>
            <button type="button" className="link-btn" onClick={onExplore}>Or start from a ready-made example</button>
          </div>
        )}

        {phase === 'forging' && <Forging />}

        {phase === 'revealing' && result && <Typewriter key={result.seed + result.text.length} text={result.text} onDone={onRevealed} />}

        {ready && (
          <textarea
            className="prompt-text prompt-edit"
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            aria-label="Generated prompt (editable)"
          />
        )}
      </div>

      <div className="editor-foot">
        <span className="chars">
          <b>{count.toLocaleString()}</b> characters
          {result && ready && result.signals.length > 0 && <span className="focus"> · focus: {result.signals.join(', ')}</span>}
        </span>
        <div className="actions">
          {phase === 'revealing' && (
            <button type="button" className="btn btn-ghost" onClick={onRevealed}>
              <FastForward size={15} /> Skip
            </button>
          )}
          {ready && (
            <>
              <button type="button" className="btn btn-ghost" onClick={onRegenerate} title="Generate a new variation">
                <RefreshCw size={15} /> <span className="lbl">Regenerate</span>
              </button>
              <button type="button" className="btn btn-ghost" onClick={onClear} title="Clear the workspace">
                <Eraser size={15} /> <span className="lbl">Clear</span>
              </button>
              <button type="button" className={`btn btn-ghost ${saved ? 'is-saved' : ''}`} onClick={onSave} disabled={saved}>
                {saved ? <BookmarkCheck size={15} /> : <BookmarkPlus size={15} />} <span className="lbl">{saved ? 'Saved' : 'Save'}</span>
              </button>
              <button type="button" className={`btn btn-copy ${copied ? 'copied' : ''}`} onClick={copy}>
                <span className="copy-swap">
                  <span className="c1"><Copy size={15} /> Copy</span>
                  <span className="c2"><Check size={15} /> Copied</span>
                </span>
              </button>
            </>
          )}
        </div>
      </div>
      {copied && <div className="toast" role="status">Prompt copied to clipboard</div>}
    </div>
  )
}
