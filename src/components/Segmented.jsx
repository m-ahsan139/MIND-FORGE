import { useLayoutEffect, useRef, useState } from 'react'

/* Option group with a sliding ember indicator behind the active choice. */
export default function Segmented({ label, options, value, onChange, wrap = false }) {
  const refs = useRef({})
  const boxRef = useRef(null)
  const [pill, setPill] = useState(null)

  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[value]
      if (el) setPill({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (boxRef.current) ro.observe(boxRef.current)
    return () => ro.disconnect()
  }, [value, options])

  return (
    <fieldset className="field">
      <legend className="field-label">{label}</legend>
      <div ref={boxRef} className={`seg ${wrap ? 'seg-wrap' : ''}`} role="radiogroup" aria-label={label}>
        {pill && (
          <span
            className="seg-pill"
            style={{ transform: `translate(${pill.x}px, ${pill.y}px)`, width: pill.w, height: pill.h }}
            aria-hidden="true"
          />
        )}
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={o === value}
            ref={(el) => (refs.current[o] = el)}
            className={`seg-opt ${o === value ? 'active' : ''}`}
            onClick={() => onChange(o)}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
