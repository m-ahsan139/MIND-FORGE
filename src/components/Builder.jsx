import { forwardRef } from 'react'
import { ArrowRight, CornerDownLeft } from 'lucide-react'
import { CATEGORIES, PLATFORMS, STYLES } from '../lib/forge.js'
import Segmented from './Segmented.jsx'
import Magnetic from './Magnetic.jsx'

const MAX = 1200

const Builder = forwardRef(function Builder({ form, setForm, onForge, busy, flash }, inputRef) {
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  const ready = form.idea.trim().length >= 4

  const submit = (e) => {
    e.preventDefault()
    if (ready && !busy) onForge()
  }

  return (
    <form className={`builder panel ${flash ? 'flash' : ''}`} onSubmit={submit}>
      <div className="field">
        <label htmlFor="idea" className="field-label field-label-lg">What are you trying to accomplish?</label>
        <div className="idea-box">
          <textarea
            id="idea"
            ref={inputRef}
            value={form.idea}
            maxLength={MAX}
            rows={5}
            placeholder="Example: I want to build a modern ecommerce website for a clothing business..."
            onChange={(e) => set('idea')(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit(e)
            }}
          />
          <div className="idea-meta">
            <span className="kbd-hint"><CornerDownLeft size={12} /> Ctrl / ⌘ + Enter to forge</span>
            <span>{form.idea.length} / {MAX}</span>
          </div>
        </div>
      </div>

      <Segmented label="Category" options={CATEGORIES} value={form.category} onChange={set('category')} wrap />
      <div className="builder-row">
        <Segmented label="AI platform" options={PLATFORMS} value={form.platform} onChange={set('platform')} wrap />
      </div>
      <Segmented label="Prompt style" options={STYLES} value={form.style} onChange={set('style')} wrap />

      <Magnetic type="submit" className="btn btn-primary btn-forge" disabled={!ready || busy} strength={0.12}>
        {busy ? 'FORGING…' : 'FORGE MY IDEA'} <ArrowRight size={18} className="arrow" />
      </Magnetic>
      {!ready && form.idea.length > 0 && <p className="hint">Add a few more words so there is something to forge.</p>}
    </form>
  )
})

export default Builder
