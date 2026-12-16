import { useEffect, useId, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Splash from './components/Splash'
import Chat from './components/Chat'
import Cursor from './components/Cursor'
import Sidebar from './components/Sidebar'
import { profile, photos, heroVideo, about, facts, projects, skills, achievements, goals, safeHref } from './data'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const YEAR = new Date().getFullYear()
const timeFmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Accra' })
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const pad2 = (n) => String(n).padStart(2, '0')

const safeGet = (k) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
const safeSet = (k, v) => {
  try {
    localStorage.setItem(k, v)
  } catch {
    /* storage can be blocked; ignore */
  }
}
const readSeen = () => {
  try {
    return sessionStorage.getItem('seen') === '1'
  } catch {
    return false
  }
}
const markSeen = () => {
  try {
    sessionStorage.setItem('seen', '1')
  } catch {
    /* ignore */
  }
}
const readSidebar = () => {
  const v = safeGet('sb')
  if (v === 'open') return true
  if (v === 'closed') return false
  return window.innerWidth >= 1100
}

function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const fn = () => setMatches(mq.matches)
    mq.addEventListener('change', fn)
    fn()
    return () => mq.removeEventListener('change', fn)
  }, [query])
  return matches
}

// Words revealed from behind a mask. Words wrapped in *stars* get the gold italic style.
function MaskWords({ text }) {
  return text.split(' ').map((raw, i) => {
    const serif = raw.includes('*')
    const w = raw.replaceAll('*', '')
    return (
      <span key={i}>
        <span className="word">
          <span className={`word-inner${serif ? ' serif' : ''}`}>{w}</span>
        </span>{' '}
      </span>
    )
  })
}

// Words that light up one by one as you scroll
function FadeWords({ text }) {
  return text.split(' ').map((w, i) => (
    <span key={i}>
      <span className="hl-word">{w}</span>{' '}
    </span>
  ))
}

function Clock() {
  const [t, setT] = useState(() => timeFmt.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setT(timeFmt.format(new Date())), 30000)
    return () => clearInterval(id)
  }, [])
  return <span>Ghana · {t} GMT</span>
}

function Badge({ text }) {
  const id = useId()
  const line = `${text.toUpperCase()} • ${text.toUpperCase()} • `
  return (
    <svg className="badge" viewBox="0 0 200 200" role="img" aria-label={text}>
      <defs>
        <path id={id} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
      </defs>
      <text className="badge-text">
        <textPath href={`#${id}`} textLength="486" lengthAdjust="spacing">
          {line}
        </textPath>
      </text>
      <path className="badge-star" d="M100 78 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2z" />
    </svg>
  )
}

const NAV = [
  { id: 'top', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'achievements', label: 'Awards' },
  { id: 'goals', label: 'Goals' },
  { id: 'contact', label: 'Contact' },
]

export default function App() {
  const rootRef = useRef(null)
  const lenisRef = useRef(null)
  const videoRef = useRef(null)
  const [seen] = useState(readSeen)
  const [ready, setReady] = useState(seen)
  const [expanded, setExpanded] = useState(readSidebar)
  const [drawerRaw, setDrawerOpen] = useState(false)
  const [active, setActive] = useState('top')
  const isMobile = useMedia('(max-width: 899px)')
  const drawerOpen = drawerRaw && isMobile // the drawer only exists on phone-sized screens

  // Smooth scrolling wired to ScrollTrigger. Locked until the splash finishes.
  useEffect(() => {
    const lenis = new Lenis({ lerp: reduceMotion() ? 1 : 0.1 })
    lenisRef.current = lenis
    if (!seen) lenis.stop()
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [seen])

  // Freeze the page while the mobile drawer is open; Escape closes it
  useEffect(() => {
    if (!ready) return
    if (drawerOpen) lenisRef.current?.stop()
    else lenisRef.current?.start()
    const onKey = (e) => e.key === 'Escape' && setDrawerOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen, ready])

  // Collapsing the sidebar changes the page width, so re-measure the scroll animations afterwards
  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 700)
    return () => clearTimeout(id)
  }, [expanded])

  // Highlight the section being read
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Scroll-driven animations
  useEffect(() => {
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Photo reel: pinned, each photo wipes up over the last
        const slides = gsap.utils.toArray('.reel-slide')
        const n = slides.length
        if (n > 1) {
          gsap.set(slides.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' })
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: '.reel',
              start: 'top top',
              end: () => '+=' + window.innerHeight * (n - 1),
              pin: true,
              scrub: 0.5,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          })
          tl.fromTo(slides[0].querySelector('img'), { scale: 1.2 }, { scale: 1.05, duration: 1 }, 0)
          slides.forEach((s, i) => {
            if (i === 0) return
            tl.fromTo(s, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, i - 1)
            tl.fromTo(s.querySelector('img'), { scale: 1.4 }, { scale: 1.05, duration: 1 }, i - 1)
            tl.to('.reel-cap-inner', { yPercent: -(100 * i) / n, duration: 1, ease: 'power2.inOut' }, i - 1)
            tl.to('.reel-num-inner', { yPercent: -(100 * i) / n, duration: 1, ease: 'power2.inOut' }, i - 1)
          })
        }

        // 2. Hero video drifts slower than the page
        gsap.to('.hero-video', {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
        })

        // 3. About text lights up word by word
        gsap.fromTo(
          '.hl-word',
          { opacity: 0.16 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: { trigger: '.about-text', start: 'top 80%', end: 'bottom 55%', scrub: true },
          }
        )

        // 4. Generic reveals
        gsap.utils.toArray('[data-reveal]').forEach((el) => {
          gsap.from(el, {
            y: 56,
            opacity: 0,
            duration: 1.1,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 90%' },
          })
        })
      })

      gsap.to('.progress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: rootRef.current, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
      })
      ScrollTrigger.sort()
    }, rootRef)

    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => {
      mm.revert()
      ctx.revert()
    }
  }, [])

  // Once the splash lifts: start the video and play the hero intro
  useEffect(() => {
    if (!ready) return
    lenisRef.current?.start()

    // Poster only for reduced motion and data-saver users; otherwise play the clip
    const saveData = navigator.connection?.saveData === true
    const v = videoRef.current
    if (v && !reduceMotion() && !saveData) v.play().catch(() => {})

    if (reduceMotion()) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'expo.out' }, delay: 0.1 })
        .from('.hero-video', { opacity: 0, scale: 1.08, duration: 2, ease: 'power2.out' }, 0)
        .from('.hero .word-inner', { yPercent: 115, duration: 1.3, stagger: 0.07 }, 0.2)
        .from('.hero-fade', { opacity: 0, y: 24, duration: 1, stagger: 0.1 }, 0.6)
    }, rootRef)
    return () => ctx.revert()
  }, [ready])

  const goTo = (e, id) => {
    e.preventDefault()
    setDrawerOpen(false)
    lenisRef.current?.start()
    lenisRef.current?.scrollTo(id === '#top' ? 0 : id, { offset: 0 })
  }

  const toggleSidebar = () => {
    setExpanded((x) => {
      safeSet('sb', x ? 'closed' : 'open')
      return !x
    })
  }

  const links = profile.links.map((l) => ({ ...l, href: safeHref(l.href) })).filter((l) => l.href)
  const cvHref = safeHref(profile.cv) || (profile.cv && profile.cv.startsWith('/') ? profile.cv : '')
  const ghLink = links.find((l) => /github/i.test(l.label))
  const n = photos.length

  return (
    <div ref={rootRef} className="app" data-sb={expanded ? 'open' : 'closed'}>
      {!seen && (
        <Splash
          name={profile.name}
          role={profile.role}
          onDone={() => {
            markSeen()
            setReady(true)
          }}
        />
      )}
      <Cursor />
      <div className="progress" aria-hidden="true" />

      <Sidebar
        items={NAV}
        active={active}
        expanded={expanded}
        onToggle={toggleSidebar}
        isMobile={isMobile}
        drawerOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onNav={goTo}
        profile={profile}
      />

      <header className="topbar">
        <a href="#top" className="topbar-brand" onClick={(e) => goTo(e, '#top')}>
          {profile.firstName}
          <span className="dot" aria-hidden="true" />
        </a>
        <button className="topbar-menu" aria-expanded={drawerOpen} aria-controls="sidebar" onClick={() => setDrawerOpen(true)}>
          Menu
        </button>
      </header>

      <main className="main">
        {/* ---------- Hero with video ---------- */}
        <section id="top" className="hero">
          <div className="hero-media" aria-hidden="true">
            <video
              ref={videoRef}
              className="hero-video"
              poster={heroVideo.poster}
              muted
              loop
              playsInline
              preload="metadata"
              tabIndex={-1}
            >
              <source src={heroVideo.webm} type="video/webm" />
              <source src={heroVideo.mp4} type="video/mp4" />
            </video>
            <div className="hero-shade" />
          </div>
          <div className="hero-inner">
            <p className="kicker hero-fade">{profile.role}</p>
            <h2 className="hero-title">
              {profile.headline.map((line) => (
                <span className="line" key={line}>
                  <MaskWords text={line} />
                </span>
              ))}
            </h2>
            <div className="hero-lower">
              <p className="hero-intro hero-fade">{profile.intro}</p>
              <div className="hero-cta hero-fade">
                <a className="btn" href="#projects" onClick={(e) => goTo(e, '#projects')}>
                  See my work
                </a>
                <a className="btn ghost" href="#contact" onClick={(e) => goTo(e, '#contact')}>
                  Get in touch
                </a>
                {cvHref && (
                  <a className="btn ghost" href={cvHref} download>
                    Download CV
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Photo reel ---------- */}
        <section className="reel" aria-label="Photo reel">
          <div className="reel-stage">
            {photos.map((p, i) => (
              <div className="reel-slide" key={p.src}>
                <img
                  src={p.src}
                  alt={p.alt}
                  style={{ objectPosition: p.position }}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </div>
            ))}
            <div className="reel-shade" />
            <div className="reel-ui" aria-hidden="true">
              <div className="reel-top">
                <span>Selected frames</span>
                <div className="reel-num-win">
                  <div className="reel-num-inner">
                    {photos.map((p, i) => (
                      <div className="reel-num" key={p.src}>
                        {pad2(i + 1)} / {pad2(n)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="reel-bottom">
                <div className="reel-cap-win">
                  <div className="reel-cap-inner">
                    {photos.map((p) => (
                      <div className="reel-cap" key={p.src}>
                        {p.label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- About ---------- */}
        <section id="about" className="sec">
          <div className="wrap about-grid">
            <p className="eyebrow" data-reveal>
              <b>02</b> About
            </p>
            <div>
              <div className="about-text">
                {about.map((t) => (
                  <p key={t}>
                    <FadeWords text={t} />
                  </p>
                ))}
              </div>
              <dl className="facts">
                {facts.map((f) => (
                  <div className="fact" key={f.k} data-reveal>
                    <dt>{f.k}</dt>
                    <dd>{f.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ---------- Projects (cream band) ---------- */}
        <section id="projects" className="sec projects">
          <div className="wrap">
            <p className="eyebrow" data-reveal>
              <b>03</b> Projects
            </p>
            <h3 className="h-big" data-reveal>
              Things I am <em className="serif">building</em>
            </h3>
            <div className="proj-list">
              {projects.map((p, i) => {
                const href = safeHref(p.href)
                return (
                  <article className="proj" key={p.title} data-reveal data-cursor>
                    <span className="proj-i">{pad2(i + 1)}</span>
                    <div className="proj-main">
                      <h4>{p.title}</h4>
                      <p>{p.text}</p>
                    </div>
                    <ul className="proj-stack">
                      {p.stack.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <span className="proj-status">{p.status}</span>
                    {href && (
                      <a className="proj-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.title}`}>
                        ↗
                      </a>
                    )}
                  </article>
                )
              })}
            </div>
            {ghLink && (
              <a className="more-link" href={ghLink.href} target="_blank" rel="noopener noreferrer" data-reveal>
                More projects on GitHub ↗
              </a>
            )}
          </div>
        </section>

        {/* ---------- Skills marquee ---------- */}
        <section id="skills" className="skills" aria-label="Skills">
          {[false, true].map((rev) => (
            <div className={`marquee${rev ? ' rev' : ''}`} key={String(rev)}>
              {[0, 1].map((g) => (
                <div className="marquee-group" key={g} aria-hidden={g === 1}>
                  {skills.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </section>

        {/* ---------- Achievements ---------- */}
        <section id="achievements" className="sec">
          <div className="wrap">
            <p className="eyebrow" data-reveal>
              <b>04</b> Awards
            </p>
            {achievements.map((a) => (
              <div className="award" key={a.title} data-reveal>
                <div>
                  <h3 className="h-big">{a.title}</h3>
                  {(a.org || a.year) && <p className="award-meta">{[a.org, a.year].filter(Boolean).join(' · ')}</p>}
                </div>
                <Badge text={a.title} />
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Goals ---------- */}
        <section id="goals" className="sec">
          <div className="wrap">
            <p className="eyebrow" data-reveal>
              <b>05</b> Goals
            </p>
            <ol className="goals">
              {goals.map((g, i) => (
                <li key={g} data-reveal>
                  <span>{pad2(i + 1)}</span>
                  <p>{g}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Contact ---------- */}
        <section id="contact" className="contact">
          <div className="wrap">
            <p className="eyebrow" data-reveal>
              <b>06</b> Contact
            </p>
            <h3 className="contact-title" data-reveal>
              Let&apos;s build something <em className="serif">together</em>.
            </h3>
            <a className="mail" href={`mailto:${profile.email}`} data-reveal>
              {profile.email}
            </a>
            {cvHref && (
              <a className="btn cv-btn" href={cvHref} download data-reveal>
                Download my CV
              </a>
            )}
            {links.length > 0 && (
              <div className="social" data-reveal>
                {links.map((l) => (
                  <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label} ↗
                  </a>
                ))}
              </div>
            )}
            <footer className="foot">
              <span>
                © {YEAR} {profile.name}
              </span>
              <Clock />
              <a href="#top" onClick={(e) => goTo(e, '#top')}>
                Back to top ↑
              </a>
            </footer>
          </div>
        </section>
      </main>

      <Chat firstName={profile.firstName} />
    </div>
  )
}