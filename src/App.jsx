import { useCallback, useEffect, useRef, useState } from 'react'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Builder from './components/Builder.jsx'
import Output from './components/Output.jsx'
import Explore from './components/Explore.jsx'
import History from './components/History.jsx'
import Footer from './components/Footer.jsx'
import Reveal from './components/Reveal.jsx'
import Spotlight from './components/Spotlight.jsx'
import { forgePrompt } from './lib/forge.js'
import { useLocalState, useReducedMotion } from './lib/storage.js'

const EMPTY_FORM = { idea: '', category: 'Software Development', platform: 'ChatGPT', style: 'Professional' }
const SECTIONS = ['workspace', 'explore', 'history']

export default function App() {
  const [theme, setTheme] = useLocalState('mf-theme', 'dark')
  const [history, setHistory] = useLocalState('mf-history', [])
  const [form, setForm] = useLocalState('mf-draft', EMPTY_FORM)
  const [phase, setPhase] = useState('idle') // idle | forging | revealing | done
  const [result, setResult] = useState(null)
  const [text, setText] = useState('')
  const [savedText, setSavedText] = useState(null)
  const [active, setActive] = useState('workspace')
  const [flash, setFlash] = useState(false)
  const reduced = useReducedMotion()
  const inputRef = useRef(null)
  const timer = useRef(0)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0F0E0D' : '#F5F1EB')
  }, [theme])

  /* Active nav item follows scroll position */
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const line = window.innerHeight * 0.35
      let current = 'workspace'
      for (const id of SECTIONS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = 'history'
      setActive(current)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [history.length])

  useEffect(() => () => clearTimeout(timer.current), [])

  const navigate = useCallback((id) => {
    const behavior = reduced ? 'auto' : 'smooth'
    if (id === 'top') return window.scrollTo({ top: 0, behavior })
    document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
  }, [reduced])

  const run = useCallback((input, seed) => {
    clearTimeout(timer.current)
    setPhase('forging')
    setSavedText(null)
    timer.current = setTimeout(() => {
      const out = forgePrompt({ ...input, seed })
      setResult({ ...out, seed, meta: { ...input } })
      setText(out.text)
      setPhase(reduced ? 'done' : 'revealing')
    }, reduced ? 250 : 1150)
  }, [reduced])

  const forge = () => run({ ...form, idea: form.idea.trim() }, 1)
  const regenerate = () => result && run(result.meta, result.seed + 1)
  const onRevealed = useCallback(() => setPhase('done'), [])

  const clear = () => {
    clearTimeout(timer.current)
    setPhase('idle')
    setResult(null)
    setText('')
    setSavedText(null)
    setForm((f) => ({ ...f, idea: '' }))
    inputRef.current?.focus()
  }

  const save = () => {
    if (!result || !text.trim()) return
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      idea: result.meta.idea,
      category: result.meta.category,
      platform: result.meta.platform,
      style: result.meta.style,
      prompt: text,
      createdAt: Date.now(),
    }
    setHistory((h) => [entry, ...h].slice(0, 50))
    setSavedText(text)
  }

  const focusBuilder = () => {
    navigate('workspace')
    setFlash(true)
    setTimeout(() => setFlash(false), 900)
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), reduced ? 0 : 500)
  }

  const useExample = (ex) => {
    setForm({ idea: ex.idea, category: ex.category, platform: ex.platform, style: ex.style })
    focusBuilder()
  }

  const reuse = (item) => {
    clearTimeout(timer.current)
    const meta = { idea: item.idea, category: item.category, platform: item.platform, style: item.style }
    setForm(meta)
    setResult({ text: item.prompt, signals: [], seed: 1, meta })
    setText(item.prompt)
    setSavedText(item.prompt)
    setPhase('done')
    focusBuilder()
  }

  return (
    <>
      <Spotlight />
      <Nav
        active={active}
        theme={theme}
        onTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onNavigate={navigate}
        historyCount={history.length}
      />
      <main>
        <Hero onStart={focusBuilder} />

        <section className="section workspace" id="workspace">
          <div className="wrap">
            <Reveal className="section-head">
              <h2>Workspace</h2>
              <p>Describe what you want in plain words. MIND FORGE picks an expert role, structures the task and formats it for your AI.</p>
            </Reveal>
            <div className="workspace-grid">
              <Reveal delay={80}>
                <Builder ref={inputRef} form={form} setForm={setForm} onForge={forge} busy={phase === 'forging'} flash={flash} />
              </Reveal>
              <Reveal delay={180} className="output-col">
                <Output
                  phase={phase}
                  result={result}
                  text={text}
                  setText={setText}
                  onRevealed={onRevealed}
                  onRegenerate={regenerate}
                  onClear={clear}
                  onSave={save}
                  saved={savedText !== null && savedText === text}
                  onExplore={() => navigate('explore')}
                />
              </Reveal>
            </div>
          </div>
        </section>

        <Explore onUse={useExample} />
        <History
          items={history}
          onReuse={reuse}
          onDelete={(id) => setHistory((h) => h.filter((x) => x.id !== id))}
          onClear={() => setHistory([])}
        />
      </main>
      <Footer onNavigate={navigate} />
    </>
  )
}
