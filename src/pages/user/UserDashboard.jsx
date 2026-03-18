import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function UserDashboard() {
  const [stats, setStats] = useState({ registered: 0, attended: 0, upcoming: 0 })
  const [upcoming, setUpcoming] = useState([])
  const [loading, setLoading] = useState(true)
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!profile) return
    Promise.all([
      supabase.from('registrations').select('*, events(*)').eq('user_id', profile.id).order('created_at', { ascending: false }),
    ]).then(([{ data: regs }]) => {
      const all = regs || []
      const now = new Date()
      const attended = all.filter(r => r.checked_in).length
      const upcomingRegs = all.filter(r => r.events && new Date(r.events.date) >= now)
      setStats({ registered: all.length, attended, upcoming: upcomingRegs.length })
      setUpcoming(upcomingRegs.slice(0, 4))
      setLoading(false)
    })
  }, [profile])

  const handleLogout = async () => { await signOut(); navigate('/login') }

  const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  const fmtTime = (t) => {
    if (!t) return ''
    const [h, m] = t.split(':'); const hr = parseInt(h)
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`
  }

  const statCards = [
    { label: 'Total Registrations', value: stats.registered, icon: '🎫', color: 'var(--blue-light)', text: 'var(--blue)' },
    { label: 'Events Attended', value: stats.attended, icon: '✅', color: 'var(--green-light)', text: 'var(--green)' },
    { label: 'Upcoming Events', value: stats.upcoming, icon: '📅', color: 'var(--gold-light)', text: 'var(--gold)' },
  ]

  return (
    <div style={styles.page}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.brand}>
            <div style={styles.brandIcon}>E</div>
            <span style={styles.brandName}>EventMi</span>
          </div>
          <nav style={styles.nav}>
            <button style={styles.navBtn} onClick={() => navigate('/user/events')}>Browse Events</button>
            <button style={styles.navBtn} onClick={() => navigate('/user/tickets')}>My Tickets</button>
            <button style={styles.navActive}>Dashboard</button>
          </nav>
          <button style={styles.logoutBtn} onClick={handleLogout}>Sign out</button>
        </div>
      </header>

      <div style={styles.body}>
        {/* Welcome */}
        <div style={styles.welcome}>
          <div style={styles.welcomeLeft}>
            <div style={styles.welcomeAvatar}>
              {profile?.full_name?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <h1 style={styles.welcomeTitle}>Welcome back, {profile?.full_name?.split(' ')[0]}!</h1>
              <p style={styles.welcomeSub}>{profile?.email}</p>
            </div>
          </div>
          <button style={styles.browseBtn} onClick={() => navigate('/user/events')}>
            Browse Events →
          </button>
        </div>

        {/* Stats */}
        {loading ? (
          <div style={styles.statsGrid}>
            {[1,2,3].map(i => <div key={i} style={styles.skeleton} />)}
          </div>
        ) : (
          <div style={styles.statsGrid}>
            {statCards.map(s => (
              <div key={s.label} style={{ ...styles.statCard, background: s.color }}>
                <div style={styles.statRow}>
                  <span style={styles.statIcon}>{s.icon}</span>
                  <span style={{ ...styles.statValue, color: s.text }}>{s.value}</span>
                </div>
                <p style={styles.statLabel}>{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Upcoming */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Upcoming Events</h2>
            <button style={styles.seeAll} onClick={() => navigate('/user/tickets')}>See all tickets →</button>
          </div>
          {loading ? (
            <div style={{ padding: '2rem', color: 'var(--text3)', textAlign: 'center' }}>Loading…</div>
          ) : upcoming.length === 0 ? (
            <div style={styles.emptyBox}>
              <p>No upcoming events registered.</p>
              <button style={styles.browseBtn2} onClick={() => navigate('/user/events')}>Browse Events</button>
            </div>
          ) : (
            <div style={styles.upcomingList}>
              {upcoming.map(r => (
                <div key={r.id} style={styles.upcomingItem}>
                  <div style={styles.upcomingDate}>
                    <span style={styles.upMonth}>
                      {new Date(r.events.date).toLocaleString('en', { month: 'short' }).toUpperCase()}
                    </span>
                    <span style={styles.upDay}>{new Date(r.events.date).getDate()}</span>
                  </div>
                  <div style={styles.upInfo}>
                    <p style={styles.upTitle}>{r.events.title}</p>
                    <p style={styles.upMeta}>
                      {fmtTime(r.events.time)} &nbsp;·&nbsp; {r.events.location}
                    </p>
                  </div>
                  <button style={styles.ticketBtn} onClick={() => navigate('/user/tickets')}>
                    🎫 View Ticket
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div style={styles.quickLinks}>
          <button style={styles.quickBtn} onClick={() => navigate('/user/events')}>
            <span style={styles.quickIcon}>🔍</span>
            <span style={styles.quickLabel}>Browse Events</span>
            <span style={styles.quickArrow}>→</span>
          </button>
          <button style={styles.quickBtn} onClick={() => navigate('/user/tickets')}>
            <span style={styles.quickIcon}>🎫</span>
            <span style={styles.quickLabel}>My Tickets</span>
            <span style={styles.quickArrow}>→</span>
          </button>
        </div>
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
  brandName: { fontWeight: 800, fontSize: '1rem' },
  nav: { flex: 1, display: 'flex', gap: '4px' },
  navBtn: { padding: '6px 14px', background: 'none', border: 'none', borderRadius: '7px', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text3)', cursor: 'pointer' },
  navActive: { padding: '6px 14px', background: 'var(--green-light)', border: 'none', borderRadius: '7px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--green-text)', cursor: 'pointer' },
  logoutBtn: { padding: '6px 14px', background: 'none', border: '1px solid var(--border)', borderRadius: '7px', fontSize: '0.825rem', fontWeight: 500, color: 'var(--text3)', cursor: 'pointer' },
  body: { flex: 1, maxWidth: '900px', margin: '0 auto', padding: '2rem', width: '100%' },
  welcome: { background: 'var(--green)', borderRadius: 'var(--radius-lg)', padding: '1.75rem 2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' },
  welcomeLeft: { display: 'flex', alignItems: 'center', gap: '14px' },
  welcomeAvatar: { width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(255,255,255,0.15)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.2rem' },
  welcomeTitle: { fontSize: '1.15rem', fontWeight: 800, color: '#fff' },
  welcomeSub: { fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginTop: '2px' },
  browseBtn: { padding: '9px 18px', background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 'var(--radius)', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.25rem' },
  skeleton: { height: '90px', background: 'var(--surface)', borderRadius: 'var(--radius-lg)', animation: 'pulse 1.5s ease infinite' },
  statCard: { borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.5rem' },
  statRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' },
  statIcon: { fontSize: '1.3rem' },
  statValue: { fontSize: '1.8rem', fontWeight: 800 },
  statLabel: { fontSize: '0.8rem', color: 'var(--text3)', fontWeight: 500 },
  section: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '1rem', boxShadow: 'var(--shadow)' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' },
  sectionTitle: { fontSize: '0.95rem', fontWeight: 700 },
  seeAll: { background: 'none', border: 'none', color: 'var(--green)', fontWeight: 600, fontSize: '0.825rem', cursor: 'pointer' },
  emptyBox: { padding: '2.5rem', textAlign: 'center', color: 'var(--text3)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' },
  browseBtn2: { padding: '8px 16px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontWeight: 600, fontSize: '0.825rem', cursor: 'pointer' },
  upcomingList: { display: 'flex', flexDirection: 'column' },
  upcomingItem: { display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' },
  upcomingDate: { display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'var(--green-light)', borderRadius: '8px', padding: '6px 10px', minWidth: '46px' },
  upMonth: { fontSize: '0.58rem', fontWeight: 700, color: 'var(--green-text)', letterSpacing: '0.05em' },
  upDay: { fontSize: '1.3rem', fontWeight: 800, color: 'var(--green)', lineHeight: 1.1 },
  upInfo: { flex: 1, minWidth: 0 },
  upTitle: { fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  upMeta: { fontSize: '0.78rem', color: 'var(--text3)', marginTop: '2px' },
  ticketBtn: { padding: '6px 12px', background: 'var(--green-light)', color: 'var(--green-text)', border: 'none', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' },
  quickLinks: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  quickBtn: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', boxShadow: 'var(--shadow)', transition: 'box-shadow 0.15s' },
  quickIcon: { fontSize: '1.3rem' },
  quickLabel: { flex: 1, fontWeight: 600, fontSize: '0.9rem', textAlign: 'left' },
  quickArrow: { color: 'var(--text4)', fontSize: '1rem' },
  footer: { textAlign: 'center', padding: '1.25rem', fontSize: '0.78rem', color: 'var(--text4)', borderTop: '1px solid var(--border)' },
}
