import { useState } from 'react'
import { Check, Copy, RotateCcw, Trash2 } from 'lucide-react'
import { copyText } from '../lib/storage.js'
import Reveal from './Reveal.jsx'

const fmt = (ts) =>
  new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

export default function History({ items, onReuse, onDelete, onClear }) {
  const [confirm, setConfirm] = useState(false)
  const [copiedId, setCopiedId] = useState(null)

  const copy = async (item) => {
    if (await copyText(item.prompt)) {
      setCopiedId(item.id)
      setTimeout(() => setCopiedId((c) => (c === item.id ? null : c)), 1500)
    }
  }

  return (
    <section className="section" id="history">
      <div className="wrap">
        <Reveal className="section-head head-row">
          <div>
            <h2>History</h2>
            <p>Prompts you save stay in this browser only. Nothing is uploaded.</p>
          </div>
          {items.length > 0 && (
            <div className="clear-all">
              {confirm ? (
                <>
                  <span>Delete all {items.length}?</span>
                  <button type="button" className="btn btn-danger" onClick={() => { onClear(); setConfirm(false) }}>Yes, clear</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setConfirm(false)}>Cancel</button>
                </>
              ) : (
                <button type="button" className="btn btn-ghost" onClick={() => setConfirm(true)}>
                  <Trash2 size={15} /> Clear history
                </button>
              )}
            </div>
          )}
        </Reveal>

        {items.length === 0 ? (
          <Reveal className="history-empty">
            <p>No saved prompts yet. Forge one in the workspace and press <b>Save</b> to keep it here.</p>
          </Reveal>
        ) : (
          <ul className="history-list">
            {items.map((item) => (
              <li key={item.id} className="history-item">
                <div className="h-main">
                  <p className="h-idea">{item.idea}</p>
                  <p className="h-meta">
                    <time dateTime={new Date(item.createdAt).toISOString()}>{fmt(item.createdAt)}</time>
                    <span>{item.category}</span><span>{item.platform}</span><span>{item.style}</span>
                    <span>{item.prompt.length.toLocaleString()} chars</span>
                  </p>
                </div>
                <div className="h-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => onReuse(item)}>
                    <RotateCcw size={15} /> Reuse
                  </button>
                  <button type="button" className="icon-btn" onClick={() => copy(item)} aria-label="Copy prompt" title="Copy prompt">
                    {copiedId === item.id ? <Check size={16} className="ok" /> : <Copy size={16} />}
                  </button>
                  <button type="button" className="icon-btn danger" onClick={() => onDelete(item.id)} aria-label="Delete prompt" title="Delete">
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
