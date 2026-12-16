import { safeHref } from '../data'

const Chevron = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
)

export default function Sidebar({ items, active, expanded, onToggle, isMobile, drawerOpen, onClose, onNav, profile }) {
  const hidden = isMobile && !drawerOpen
  const shortName = profile.name.split(' ').slice(0, 2).join(' ')
  const links = profile.links.map((l) => ({ ...l, href: safeHref(l.href) })).filter((l) => l.href)

  return (
    <>
      <div className={`sb-scrim${drawerOpen ? ' show' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside id="sidebar" className={`sb${drawerOpen ? ' drawer-open' : ''}`} inert={hidden} aria-label="Site navigation">
        <div className="sb-head">
          <a href="#top" className="sb-brand" onClick={(e) => onNav(e, '#top')} title={profile.name}>
            <span className="sb-mono" aria-hidden="true">E</span>
            <span className="sb-fade">
              <strong>{shortName}</strong>
              <small>Developer · Educator</small>
            </span>
          </a>
          {isMobile ? (
            <button className="sb-btn" onClick={onClose} aria-label="Close menu">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          ) : (
            <button
              className="sb-btn sb-toggle"
              onClick={onToggle}
              aria-expanded={expanded}
              aria-controls="sidebar-nav"
              aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
              title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              <Chevron />
            </button>
          )}
        </div>

        {/* data-lenis-prevent lets the sidebar scroll natively on short screens */}
        <nav id="sidebar-nav" className="sb-nav" aria-label="Sections" data-lenis-prevent>
          {items.map((it, i) => (
            <a
              key={it.id}
              href={`#${it.id}`}
              className={active === it.id ? 'active' : ''}
              aria-current={active === it.id ? 'location' : undefined}
              onClick={(e) => onNav(e, `#${it.id}`)}
              title={it.label}
            >
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <span className="t sb-fade">{it.label}</span>
            </a>
          ))}
        </nav>

        <div className="sb-foot sb-fade">
          {profile.cv && profile.cv.startsWith('/') && (
            <a className="sb-cv" href={profile.cv} download>
              Download CV <span aria-hidden="true">↓</span>
            </a>
          )}
          <a className="sb-mail" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          {links.length > 0 && (
            <div className="sb-social">
              {links.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} ↗
                </a>
              ))}
            </div>
          )}
        </div>
      </aside>
    </>
  )
}