import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Floating maths and code symbols in the background (fixed layout, no randomness in render).
const SYMBOLS = [
  ['∫', 8, 16, 3.4], ['∑', 84, 12, 3], ['π', 20, 70, 3.6], ['√', 72, 64, 3.2],
  ['∞', 46, 8, 2.6], ['Δ', 90, 44, 2.8], ['θ', 6, 46, 2.8], ['{ }', 60, 82, 2.2],
  ['</>', 30, 30, 2], ['λ', 78, 28, 2.6], ['≠', 14, 88, 2.4], ['dx', 52, 90, 2],
]
const STATUS = [
  [0, 'Initialising'],
  [28, 'Solving for x'],
  [60, 'Compiling ideas'],
  [92, 'Ready'],
]
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export default function Splash({ name, role, onDone }) {
  const root = useRef(null)
  const canvasRef = useRef(null)
  const num = useRef(null)
  const status = useRef(null)
  const sub = useRef(null)
  const tlRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    let raf = 0
    let ctxG = null
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canvas = canvasRef.current
    const c = canvas.getContext('2d')
    const state = { arrive: 0, burst: 0, text: 0, shine: 0 }

    const BG = '#0a0806'
    const GOLD = '#e2b25a'
    const CREAM = '#f3eadb'

    const start = async () => {
      const fontSpec = (px) => `600 ${px}px "Fraunces Variable", Georgia, serif`
      try {
        await Promise.race([
          document.fonts.load(fontSpec(100), name),
          new Promise((r) => setTimeout(r, 1500)),
        ])
      } catch { /* fall back to the serif stack */ }
      if (cancelled) return

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const W = window.innerWidth
      const H = window.innerHeight
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      c.setTransform(dpr, 0, 0, dpr, 0, 0)

      // ---- layout of the name (one line on wide screens, one word per line on phones)
      const words = name.split(' ')
      const lines = W < 640 && words.length > 1 ? words : [name]
      c.font = fontSpec(100)
      const widest = Math.max(...lines.map((l) => c.measureText(l).width))
      const size = Math.min((W * 0.84 * 100) / widest, 170, (H * 0.34) / lines.length)
      const lineH = size * 1.08
      const cx = W / 2
      const cy = H * 0.47
      const blockH = lineH * lines.length

      const drawName = (fill) => {
        c.font = fontSpec(size)
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillStyle = fill
        lines.forEach((l, i) => c.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * lineH))
      }

      // place the role line under the name
      if (sub.current) sub.current.style.top = `${cy + blockH / 2 + 14}px`

      // ---- sample the name into particle targets
      const off = document.createElement('canvas')
      off.width = W
      off.height = H
      const oc = off.getContext('2d', { willReadFrequently: true })
      oc.font = fontSpec(size)
      oc.textAlign = 'center'
      oc.textBaseline = 'middle'
      oc.fillStyle = '#fff'
      lines.forEach((l, i) => oc.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * lineH))
      const img = oc.getImageData(0, 0, W, H).data
      const maxP = W < 700 ? 2200 : 4200
      let step = W < 700 ? 4 : 5
      let pts = []
      for (let tries = 0; tries < 8; tries++) {
        pts = []
        for (let y = 0; y < H; y += step) {
          for (let x = 0; x < W; x += step) {
            if (img[(y * W + x) * 4 + 3] > 140) pts.push(x, y)
          }
        }
        if (pts.length / 2 <= maxP) break
        step += 1
      }
      const N = pts.length / 2
      const tx = new Float32Array(N), ty = new Float32Array(N)
      const sx = new Float32Array(N), sy = new Float32Array(N)
      const dl = new Float32Array(N), ph = new Float32Array(N)
      const bx = new Float32Array(N), by = new Float32Array(N)
      const sz = new Float32Array(N), col = new Uint8Array(N)
      const R = Math.hypot(W, H) * 0.6
      for (let i = 0; i < N; i++) {
        tx[i] = pts[i * 2]
        ty[i] = pts[i * 2 + 1]
        const a = Math.random() * Math.PI * 2
        const r = R * (0.55 + Math.random() * 0.6)
        sx[i] = cx + Math.cos(a) * r
        sy[i] = cy + Math.sin(a) * r
        // later arrivals toward the right-hand side of the name, so it "writes" across
        dl[i] = clamp((tx[i] / W) * 0.28 + Math.random() * 0.2)
        ph[i] = Math.random() * 6.28
        const ba = Math.atan2(ty[i] - cy, tx[i] - cx) + (Math.random() - 0.5) * 1.2
        const bd = 180 + Math.random() * 620
        bx[i] = Math.cos(ba) * bd
        by[i] = Math.sin(ba) * bd
        sz[i] = (0.9 + Math.random() * 1.5) * (W < 700 ? 0.85 : 1)
        col[i] = Math.random() < 0.72 ? 0 : 1
      }

      const frame = (ms) => {
        const t = ms / 1000
        const a = state.arrive
        const b = state.burst
        // trail: partly fade the previous frame instead of clearing
        c.globalAlpha = reduced ? 1 : 0.26
        c.fillStyle = BG
        c.fillRect(0, 0, W, H)
        c.globalAlpha = 1

        // two sine waves that flatten into a line as the name is solved
        const amp = (1 - a) * 46 + 1.5
        const wy = H * 0.8
        c.lineWidth = 1.2
        for (let k = 0; k < 2; k++) {
          c.strokeStyle = k ? 'rgba(243,234,219,0.14)' : 'rgba(226,178,90,0.4)'
          c.beginPath()
          for (let x = 0; x <= W; x += 6) {
            const y = wy + Math.sin(x * 0.012 + t * (2 + k) + k * 1.6) * amp * (k ? 0.6 : 1)
            if (x === 0) c.moveTo(x, y)
            else c.lineTo(x, y)
          }
          c.stroke()
        }

        // particles
        c.globalAlpha = clamp(1 - b * 1.15)
        if (c.globalAlpha > 0) {
          const eb = 1 - Math.pow(1 - b, 3)
          for (let ci = 0; ci < 2; ci++) {
            c.fillStyle = ci ? CREAM : GOLD
            for (let i = 0; i < N; i++) {
              if (col[i] !== ci) continue
              const u = clamp((a - dl[i]) / 0.62)
              const e = 1 - Math.pow(1 - u, 4)
              const rem = 1 - e
              const ox = (sx[i] - tx[i]) * rem
              const oy = (sy[i] - ty[i]) * rem
              const ang = rem * 1.5
              const ca = Math.cos(ang), sa = Math.sin(ang)
              let x = tx[i] + ox * ca - oy * sa
              let y = ty[i] + ox * sa + oy * ca
              if (u >= 1) {
                x += Math.sin(t * 2.2 + ph[i]) * 0.7
                y += Math.cos(t * 1.9 + ph[i]) * 0.7
              }
              x += bx[i] * eb
              y += by[i] * eb
              const s = sz[i] * (u >= 1 ? 1 + Math.sin(t * 3 + ph[i]) * 0.25 : 1)
              c.fillRect(x - s / 2, y - s / 2, s, s)
            }
          }
        }

        // crisp name with a gold shine sweeping across it
        if (state.text > 0.001) {
          c.globalAlpha = state.text * (1 - clamp(b * 1.6))
          c.font = fontSpec(size)
          const w = widest * (size / 100)
          const x0 = cx - w / 2
          const g = c.createLinearGradient(x0, 0, x0 + w, 0)
          const s = state.shine * 1.5 - 0.25
          const p1 = clamp(s - 0.18), p2 = clamp(s), p3 = clamp(s + 0.18)
          g.addColorStop(0, CREAM)
          g.addColorStop(p1, CREAM)
          g.addColorStop(p2, '#ffe2a0')
          g.addColorStop(p3, CREAM)
          g.addColorStop(1, CREAM)
          drawName(g)
        }
        c.globalAlpha = 1
      }

      const tick = (ms) => {
        frame(ms)
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)

      // ---- timeline
      ctxG = gsap.context(() => {
        const counter = { v: 0 }
        const setCounter = () => {
          const v = Math.round(counter.v)
          if (num.current) num.current.textContent = String(v).padStart(3, '0')
          if (status.current) {
            let label = STATUS[0][1]
            for (const [at, text] of STATUS) if (v >= at) label = text
            if (status.current.textContent !== label) status.current.textContent = label
          }
        }
        gsap.set(root.current, { clipPath: 'inset(0% 0% 0% 0%)' })
        const tl = gsap.timeline()
        tlRef.current = tl

        if (reduced) {
          state.arrive = 1
          state.text = 1
          state.shine = 1
          counter.v = 100
          setCounter()
          tl.from('.splash-sub', { opacity: 0, duration: 0.5 }).to({}, { duration: 0.9 })
        } else {
          tl.from('.splash-sym', { opacity: 0, scale: 0.6, duration: 1.4, stagger: 0.08, ease: 'expo.out' }, 0)
            .to(state, { arrive: 1, duration: 2.5, ease: 'power1.inOut' }, 0.2)
            .to(counter, { v: 100, duration: 2.9, ease: 'power2.inOut', onUpdate: setCounter }, 0)
            .to('.splash-line', { scaleX: 1, duration: 2.9, ease: 'power2.inOut' }, 0)
            .to(state, { text: 1, duration: 0.7, ease: 'power2.out' }, 2.2)
            .to(state, { shine: 1, duration: 1.3, ease: 'power2.inOut' }, 2.35)
            .fromTo('.splash-sub', { opacity: 0, y: 14, letterSpacing: '0.6em' }, { opacity: 1, y: 0, letterSpacing: '0.25em', duration: 1, ease: 'expo.out' }, 2.45)
            .to('.splash-bar, .splash-skip', { opacity: 0, duration: 0.4, ease: 'power2.in' }, 3.5)
            .to('.splash-sub', { opacity: 0, y: -10, duration: 0.4, ease: 'power2.in' }, 3.55)
            .to(state, { burst: 1, duration: 1.1, ease: 'none' }, 3.65)
        }
        tl.to(
          root.current,
          { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut', onStart: onDone },
          reduced ? '>' : 4.2
        ).set(root.current, { display: 'none' })

        // gentle drifting of the background symbols
        if (!reduced) {
          gsap.utils.toArray('.splash-sym').forEach((el, i) => {
            gsap.to(el, {
              y: i % 2 ? -26 : 26,
              rotation: i % 2 ? 12 : -12,
              duration: 3.5 + (i % 4),
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
            })
          })
        }
      }, root)
    }

    start()
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      if (ctxG) ctxG.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="splash" ref={root} role="status" aria-label="Loading portfolio">
      <canvas ref={canvasRef} className="splash-canvas" aria-hidden="true" />
      <div className="splash-syms" aria-hidden="true">
        {SYMBOLS.map(([ch, left, top, size], i) => (
          <span key={i} className="splash-sym" style={{ left: `${left}%`, top: `${top}%`, fontSize: `${size}rem` }}>
            {ch}
          </span>
        ))}
      </div>
      <p className="splash-sub" ref={sub} aria-hidden="true">
        {role}
      </p>
      <div className="splash-bar" aria-hidden="true">
        <span className="splash-num" ref={num}>000</span>
        <span className="splash-meta">
          <span className="splash-status" ref={status}>Initialising</span>
          <span className="splash-track"><span className="splash-line" /></span>
        </span>
      </div>
      <button type="button" className="splash-skip" onClick={() => tlRef.current && tlRef.current.timeScale(4)}>
        Skip
      </button>
    </div>
  )
}
