import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import QRCode from 'qrcode'

export default function MyTickets() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const { profile } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!profile) return
    supabase.from('registrations')
      .select('*, events(*)')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => { setTickets(data || []); setLoading(false) })
  }, [profile])

  const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const fmtTime = (t) => {
    if (!t) return ''
    const [h, m] = t.split(':'); const hr = parseInt(h)
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.brand}>
            <div style={styles.brandIcon}>E</div>
            <span style={styles.brandName}>EventMi</span>
          </div>
          <nav style={styles.nav}>
            <button style={styles.navBtn} onClick={() => navigate('/user/events')}>Browse Events</button>
            <button style={styles.navActive}>My Tickets</button>
            <button style={styles.navBtn} onClick={() => navigate('/user/dashboard')}>Dashboard</button>
          </nav>
          <div style={styles.avatarArea}>
            <div style={styles.avatar}>{profile?.full_name?.[0]?.toUpperCase() || '?'}</div>
          </div>
        </div>
      </header>

      <div style={styles.body}>
        <div style={styles.pageHeader}>
          <h1 style={styles.pageTitle}>My Tickets</h1>
          <p style={styles.pageSub}>Your registered events and QR tickets</p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text3)' }}>Loading tickets…</div>
        ) : tickets.length === 0 ? (
          <div style={styles.empty}>
            <p style={{ fontSize: '2rem' }}>🎫</p>
            <p style={{ fontWeight: 600, marginTop: '12px' }}>No tickets yet</p>
            <p style={{ color: 'var(--text3)', fontSize: '0.875rem', marginTop: '4px' }}>Register for events to see your tickets here</p>
            <button style={styles.browseBtn} onClick={() => navigate('/user/events')}>Browse Events</button>
          </div>
        ) : (
          <div style={styles.grid}>
            {tickets.map(t => (
              <div key={t.id} style={styles.card} onClick={() => setSelected(t)}>
                <div style={styles.cardLeft}>
                  <div style={styles.indicator} />
                </div>
                <div style={styles.cardBody}>
                  <div style={styles.eventTop}>
                    <h3 style={styles.eventTitle}>{t.events?.title}</h3>
                    <span style={{ ...styles.statusBadge, ...(t.checked_in ? styles.checkedBadge : styles.confirmedBadge) }}>
                      {t.checked_in ? '✓ Attended' : 'Confirmed'}
                    </span>
                  </div>
                  <div style={styles.eventMeta}>
                    <span>📅 {fmtDate(t.events?.date)}</span>
                    <span>🕐 {fmtTime(t.events?.time)}</span>
                    <span>📍 {t.events?.location}</span>
                  </div>
                  <p style={styles.ticketId}>ID: {t.id.slice(0, 8)}…</p>
                </div>
                <div style={styles.cardRight}>
                  <span style={styles.viewBtn}>View QR →</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && <TicketModal ticket={selected} profile={profile} onClose={() => setSelected(null)} />}
    </div>
  )
}

function TicketModal({ ticket, profile, onClose }) {
  const canvasRef = useRef()

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, ticket.id, { width: 200, margin: 2 })
    }
  }, [ticket])

  const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const fmtTime = (t) => {
    if (!t) return ''
    const [h, m] = t.split(':'); const hr = parseInt(h)
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`
  }

  return (
    <div style={modal.overlay} onClick={onClose}>
      <div style={modal.box} onClick={e => e.stopPropagation()}>
        <button style={modal.close} onClick={onClose}>×</button>
        <div style={modal.top}>
          <p style={modal.topTitle}>{ticket.events?.title?.toUpperCase()}</p>
          <p style={modal.topLoc}>{ticket.events?.location}</p>
          <div style={modal.chips}>
            <span style={modal.chip}>📅 {fmtDate(ticket.events?.date)}</span>
            <span style={{ ...modal.chip, background: 'var(--gold)', color: '#fff' }}>🕐 {fmtTime(ticket.events?.time)}</span>
          </div>
        </div>
        <div style={modal.bottom}>
          <p style={modal.name}>{profile?.full_name}</p>
          <p style={modal.email}>{profile?.email}</p>
          <div style={modal.qrWrap}>
            <canvas ref={canvasRef} style={{ borderRadius: '8px' }} />
          </div>
          <div style={modal.scanNote}>⊞ Scan at the entrance</div>
          <p style={modal.idText}>{ticket.id}</p>
        </div>
      </div>
    </div>
  )
}

const modal = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000 },
  box: { background: '#fff', borderRadius: '16px', width: '340px', overflow: 'hidden', position: 'relative', boxShadow: 'var(--shadow-lg)' },
  close: { position: 'absolute', top: '10px', right: '14px', background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', zIndex: 1 },
  top: { background: 'var(--green)', padding: '1.75rem 1.5rem', textAlign: 'center', color: '#fff', borderBottom: '2px dashed rgba(255,255,255,0.2)' },
  topTitle: { fontWeight: 800, fontSize: '1rem', lineHeight: 1.3, marginBottom: '6px', letterSpacing: '0.02em' },
  topLoc: { fontSize: '0.8rem', opacity: 0.75, marginBottom: '12px' },
  chips: { display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' },
  chip: { padding: '4px 10px', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 600, background: 'rgba(255,255,255,0.15)' },
  bottom: { padding: '1.5rem', textAlign: 'center' },
  name: { fontWeight: 700, fontSize: '1rem', marginBottom: '2px' },
  email: { fontSize: '0.8rem', color: 'var(--text3)', marginBottom: '1.25rem' },
  qrWrap: { display: 'flex', justifyContent: 'center', marginBottom: '1rem' },
  scanNote: { display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--surface2)', padding: '6px 14px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 500, color: 'var(--text2)', marginBottom: '1rem' },
  idText: { fontSize: '0.65rem', color: 'var(--text4)', fontFamily: 'var(--mono)', wordBreak: 'break-all' },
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
  avatarArea: { display: 'flex', alignItems: 'center', gap: '8px' },
  avatar: { width: '30px', height: '30px', borderRadius: '50%', background: 'var(--green)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.78rem' },
  body: { flex: 1, maxWidth: '900px', margin: '0 auto', padding: '2rem', width: '100%' },
  pageHeader: { marginBottom: '1.5rem' },
  pageTitle: { fontSize: '1.5rem', fontWeight: 800 },
  pageSub: { fontSize: '0.875rem', color: 'var(--text3)', marginTop: '2px' },
  grid: { display: 'flex', flexDirection: 'column', gap: '12px' },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', display: 'flex', overflow: 'hidden', cursor: 'pointer', boxShadow: 'var(--shadow)', transition: 'box-shadow 0.15s' },
  cardLeft: { width: '6px', background: 'var(--green)', flexShrink: 0 },
  indicator: {},
  cardBody: { flex: 1, padding: '1rem 1.25rem' },
  eventTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '8px' },
  eventTitle: { fontSize: '0.95rem', fontWeight: 700 },
  statusBadge: { padding: '3px 9px', borderRadius: '99px', fontSize: '0.72rem', fontWeight: 700, whiteSpace: 'nowrap' },
  checkedBadge: { background: 'var(--green-light)', color: 'var(--green-text)' },
  confirmedBadge: { background: 'var(--blue-light)', color: 'var(--blue)' },
  eventMeta: { display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text3)', marginBottom: '6px' },
  ticketId: { fontSize: '0.72rem', color: 'var(--text4)', fontFamily: 'var(--mono)' },
  cardRight: { display: 'flex', alignItems: 'center', padding: '0 1rem' },
  viewBtn: { fontSize: '0.8rem', color: 'var(--green)', fontWeight: 600, whiteSpace: 'nowrap' },
  empty: { textAlign: 'center', padding: '4rem 2rem', background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' },
  browseBtn: { marginTop: '1rem', padding: '10px 20px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontWeight: 600, cursor: 'pointer' },
}
