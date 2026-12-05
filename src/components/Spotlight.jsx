import { useEffect, useRef } from 'react'

/* Cursor-following ember glow. Disabled on touch and reduced motion via CSS. */
export default function Spotlight() {
  const ref = useRef(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    let raf = 0
    let x = window.innerWidth / 2
    let y = window.innerHeight / 3
    const move = (e) => {
      x = e.clientX
      y = e.clientY
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0
        ref.current?.style.setProperty('--mx', `${x}px`)
        ref.current?.style.setProperty('--my', `${y}px`)
        ref.current?.classList.add('on')
      })
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [])
  return <div ref={ref} className="spotlight" aria-hidden="true" />
}
