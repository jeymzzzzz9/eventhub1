import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function BrowseEvents() {
  const [events, setEvents] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const { profile } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      supabase.from('events').select('*, registrations(count)').eq('status', 'published').order('date'),
      profile ? supabase.from('registrations').select('event_id, id').eq('user_id', profile.id) : Promise.resolve({ data: [] }),
    ]).then(([evs, regs]) => {
      setEvents(evs.data || [])
      setRegistrations(regs.data || [])
      setLoading(false)
    })
  }, [profile])

  const regMap = Object.fromEntries(registrations.map(r => [r.event_id, r.id]))

  const handleRegister = async (eventId) => {
    if (!profile) { navigate('/login'); return }
    const { data } = await supabase.from('registrations')
      .insert({ event_id: eventId, user_id: profile.id, status: 'confirmed' })
      .select('id').single()
    if (data) setRegistrations([...registrations, { event_id: eventId, id: data.id }])
  }

  const handleUnregister = async (eventId) => {
    const regId = regMap[eventId]
    if (!regId) return
    await supabase.from('registrations').delete().eq('id', regId)
    setRegistrations(registrations.filter(r => r.event_id !== eventId))
  }

  const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
  const fmtTime = (t) => {
    if (!t) return ''
    const [h, m] = t.split(':'); const hr = parseInt(h)
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`
  }

  const filtered = events.filter(ev =>
    ev.title.toLowerCase().includes(search.toLowerCase()) ||
    ev.location?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={styles.page}>
      {/* Top nav */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.brand}>
            <div style={styles.brandIcon}>E</div>
            <span style={styles.brandName}>EventMi</span>
          </div>
          <nav style={styles.nav}>
            <button style={styles.navActive}>Browse Events</button>
            <button style={styles.navBtn} onClick={() => navigate('/user/tickets')}>My Tickets</button>
            <button style={styles.navBtn} onClick={() => navigate('/user/dashboard')}>Dashboard</button>
          </nav>
          <div style={styles.avatarArea}>
            <div style={styles.avatar}>{profile?.full_name?.[0]?.toUpperCase() || '?'}</div>
            <span style={styles.userName}>{profile?.full_name}</span>
          </div>
        </div>
      </header>

      <div style={styles.body}>
        {/* Hero */}
        <div style={styles.hero}>
          <h1 style={styles.heroTitle}>Campus Events</h1>
          <p style={styles.heroSub}>Discover and register for upcoming activities</p>
          <input style={styles.heroSearch} placeholder="🔍  Search events…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Grid */}
        {loading ? (
          <div style={styles.loadingGrid}>
            {[1,2,3,4].map(i => <div key={i} style={styles.skeleton} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={styles.empty}>No events available.</div>
        ) : (
          <div style={styles.grid}>
            {filtered.map(ev => {
              const registered = Boolean(regMap[ev.id])
              const regCount = ev.registrations?.[0]?.count || 0
              const full = ev.capacity && regCount >= ev.capacity && !registered
              return (
                <div key={ev.id} style={styles.card}>
                  <div style={styles.cardTop}>
                    <div style={styles.datePill}>
                      <span style={styles.dateMonth}>
                        {new Date(ev.date).toLocaleString('en', { month: 'short' }).toUpperCase()}
                      </span>
                      <span style={styles.dateDay}>{new Date(ev.date).getDate()}</span>
                    </div>
                    {registered && <span style={styles.regBadge}>✓ Registered</span>}
                    {full && !registered && <span style={styles.fullBadge}>Full</span>}
                  </div>
                  <h3 style={styles.cardTitle}>{ev.title}</h3>
                  <p style={styles.cardDesc}>{ev.description?.slice(0, 110)}{ev.description?.length > 110 ? '…' : ''}</p>
                  <div style={styles.cardMeta}>
                    <span style={styles.metaItem}>🕐 {fmtTime(ev.time)}</span>
                    <span style={styles.metaItem}>📍 {ev.location}</span>
                    <span style={styles.metaItem}>👥 {regCount}{ev.capacity ? `/${ev.capacity}` : ''}</span>
                  </div>
                  <div style={styles.cardActions}>
                    {registered ? (
                      <>
                        <button style={styles.ticketBtn} onClick={() => navigate(`/user/tickets`)}>View Ticket</button>
                        <button style={styles.unregBtn} onClick={() => handleUnregister(ev.id)}>Unregister</button>
                      </>
                    ) : (
                      <button style={{ ...styles.registerBtn, opacity: full ? 0.5 : 1 }}
                        onClick={() => !full && handleRegister(ev.id)} disabled={full}>
                        {full ? 'Event Full' : 'Register'}
                      </button>
                    )}
                    <button style={styles.detailBtn} onClick={() => navigate(`/admin/events/${ev.id}`)}>Details</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <footer style={styles.footer}>
        <p>Saint Jude College – PHINMA Education &nbsp;·&nbsp; Powered by EventMi</p>
      </footer>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' },
  header: { background: 'var(--surface)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 100 },
  headerInner: { maxWidth: '1200px', margin: '0 auto', padding: '0 2rem', height: '58px', display: 'flex', alignItems: 'center', gap: '2rem' },
  brand: { display: 'flex', alignItems: 'center', gap: '8px' },
  brandIcon: { width: '30px', height: '30px', borderRadius: '7px', background: 'var(--green)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem' },
  brandName: { fontWeight: 800, fontSize: '1rem', color: 'var(--text)' },
  nav: { flex: 1, display: 'flex', gap: '4px' },
  navBtn: { padding: '6px 14px', background: 'none', border: 'none', borderRadius: '7px', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text3)', cursor: 'pointer' },
  navActive: { padding: '6px 14px', background: 'var(--green-light)', border: 'none', borderRadius: '7px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--green-text)', cursor: 'pointer' },
  avatarArea: { display: 'flex', alignItems: 'center', gap: '8px' },
  avatar: { width: '30px', height: '30px', borderRadius: '50%', background: 'var(--green)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.78rem' },
  userName: { fontSize: '0.825rem', fontWeight: 600, color: 'var(--text2)' },
  body: { flex: 1, maxWidth: '1200px', margin: '0 auto', padding: '0 2rem 3rem', width: '100%' },
  hero: { background: 'var(--green)', borderRadius: 'var(--radius-lg)', padding: '3rem', margin: '2rem 0 1.5rem', color: '#fff', textAlign: 'center' },
  heroTitle: { fontSize: '2.2rem', fontWeight: 800, marginBottom: '8px' },
  heroSub: { fontSize: '1rem', opacity: 0.75, marginBottom: '1.5rem' },
  heroSearch: { padding: '12px 18px', borderRadius: '99px', border: 'none', fontSize: '0.95rem', width: '100%', maxWidth: '500px', background: 'rgba(255,255,255,0.95)', color: 'var(--text)', outline: 'none' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' },
  loadingGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' },
  skeleton: { height: '240px', background: 'var(--surface)', borderRadius: 'var(--radius-lg)', animation: 'pulse 1.5s ease infinite' },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', boxShadow: 'var(--shadow)', display: 'flex', flexDirection: 'column', gap: '10px' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  datePill: { display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'var(--green-light)', borderRadius: '8px', padding: '6px 12px', minWidth: '48px' },
  dateMonth: { fontSize: '0.6rem', fontWeight: 700, color: 'var(--green-text)', letterSpacing: '0.05em' },
  dateDay: { fontSize: '1.4rem', fontWeight: 800, color: 'var(--green)', lineHeight: 1.1 },
  regBadge: { padding: '3px 9px', background: 'var(--green-light)', color: 'var(--green-text)', borderRadius: '99px', fontSize: '0.72rem', fontWeight: 700 },
  fullBadge: { padding: '3px 9px', background: 'var(--red-light)', color: 'var(--red)', borderRadius: '99px', fontSize: '0.72rem', fontWeight: 700 },
  cardTitle: { fontSize: '0.95rem', fontWeight: 700, lineHeight: 1.3 },
  cardDesc: { fontSize: '0.82rem', color: 'var(--text3)', lineHeight: 1.55, flex: 1 },
  cardMeta: { display: 'flex', flexDirection: 'column', gap: '4px', background: 'var(--surface2)', borderRadius: '8px', padding: '8px 12px' },
  metaItem: { fontSize: '0.8rem', color: 'var(--text2)' },
  cardActions: { display: 'flex', gap: '8px', marginTop: '4px' },
  registerBtn: { flex: 1, padding: '8px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontWeight: 700, fontSize: '0.825rem', cursor: 'pointer' },
  ticketBtn: { flex: 1, padding: '8px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontWeight: 700, fontSize: '0.825rem', cursor: 'pointer' },
  unregBtn: { padding: '8px 12px', background: 'none', border: '1px solid var(--border2)', borderRadius: 'var(--radius)', fontSize: '0.8rem', color: 'var(--text3)', cursor: 'pointer' },
  detailBtn: { padding: '8px 12px', background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.8rem', color: 'var(--text2)', cursor: 'pointer' },
  empty: { textAlign: 'center', padding: '4rem', color: 'var(--text4)' },
  footer: { textAlign: 'center', padding: '1.5rem', fontSize: '0.78rem', color: 'var(--text4)', borderTop: '1px solid var(--border)' },
}
