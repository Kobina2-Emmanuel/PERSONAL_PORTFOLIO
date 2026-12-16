import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// A small follower dot for mouse users only. Never shown on touch devices.
export default function Cursor() {
  const ref = useRef(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    el.style.display = 'block'
    const xTo = gsap.quickTo(el, 'x', { duration: 0.3, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.3, ease: 'power3' })
    const move = (e) => {
      xTo(e.clientX)
      yTo(e.clientY)
    }
    const over = (e) => {
      el.classList.toggle('active', Boolean(e.target.closest?.('a, button, [data-cursor]')))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
    }
  }, [])

  return <div className="cursor" ref={ref} aria-hidden="true" />
}
