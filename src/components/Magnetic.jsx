import { useRef } from 'react'

/* Button that leans gently toward the cursor. */
export default function Magnetic({ className = '', strength = 0.28, children, ...rest }) {
  const ref = useRef(null)
  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const el = ref.current
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left - r.width / 2) * strength
    const y = (e.clientY - r.top - r.height / 2) * strength
    el.style.setProperty('--tx', `${x}px`)
    el.style.setProperty('--ty', `${y}px`)
  }
  const leave = () => {
    ref.current?.style.setProperty('--tx', '0px')
    ref.current?.style.setProperty('--ty', '0px')
  }
  return (
    <button ref={ref} className={`magnetic ${className}`} onPointerMove={move} onPointerLeave={leave} {...rest}>
      <span className="magnetic-inner">{children}</span>
    </button>
  )
}
