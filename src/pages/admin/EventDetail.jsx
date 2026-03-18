import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import Layout from '../../components/Layout'
import { PageHeader } from './Dashboard'

export default function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      supabase.from('events').select('*').eq('id', id).single(),
      supabase.from('registrations').select('*, profiles(*)').eq('event_id', id).order('created_at', { ascending: false }),
    ]).then(([ev, regs]) => {
      setEvent(ev.data)
      setRegistrations(regs.data || [])
      setLoading(false)
    })
  }, [id])

  const fmt = (d) => new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const fmtTime = (t) => {
    if (!t) return ''
    const [h, m] = t.split(':')
    const hr = parseInt(h)
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`
  }

  const statusStyle = (s) => s === 'published'
    ? { background: 'var(--green-light)', color: 'var(--green-text)' }
    : s === 'cancelled'
    ? { background: 'var(--red-light)', color: 'var(--red)' }
    : { background: 'var(--surface2)', color: 'var(--text3)' }

  if (loading) return <Layout><Spinner /></Layout>
  if (!event) return <Layout><p style={{ color: 'var(--text3)', padding: '2rem' }}>Event not found.</p></Layout>

  const checkedIn = registrations.filter(r => r.checked_in).length

  return (
    <Layout>
      <PageHeader
        title={event.title}
        subtitle={`${fmt(event.date)} • ${event.location}`}
        action={
          <div style={{ display: 'flex', gap: '10px' }}>
            <button style={styles.editBtn} onClick={() => navigate(`/admin/events/edit/${id}`)}>Edit</button>
            <button style={styles.checkinBtn} onClick={() => navigate(`/admin/check-in?event=${id}`)}>Launch Check-In</button>
          </div>
        }
      />

      {/* Hero */}
      <div style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.heroGrid}>
            <HeroStat label="Date" value={fmt(event.date)} icon="📅" />
            <HeroStat label="Time" value={fmtTime(event.time) || '—'} icon="🕐" />
            <HeroStat label="Location" value={event.location} icon="📍" />
            <HeroStat label="Capacity" value={event.capacity ?? 'Unlimited'} icon="👥" />
            <HeroStat label="Registered" value={registrations.length} icon="🎫" />
            <HeroStat label="Checked In" value={`${checkedIn} / ${registrations.length}`} icon="✅" />
          </div>
          <span style={{ ...styles.badge, ...statusStyle(event.status) }}>{event.status}</span>
        </div>
        {event.description && (
          <div style={styles.descBox}>
            <p style={styles.descLabel}>About</p>
            <p style={styles.desc}>{event.description}</p>
          </div>
        )}
      </div>

      {/* Registrations */}
      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h3 style={styles.tableTitle}>Registrants <span style={styles.count}>{registrations.length}</span></h3>
        </div>
        {registrations.length === 0 ? (
          <p style={styles.empty}>No registrations yet.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {['Name', 'Email', 'Registered', 'Status'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {registrations.map(r => (
                <tr key={r.id} style={styles.tr}>
                  <td style={{ ...styles.td, fontWeight: 600 }}>{r.profiles?.full_name || '—'}</td>
                  <td style={styles.td}>{r.profiles?.email || '—'}</td>
                  <td style={styles.td}>{new Date(r.created_at).toLocaleDateString()}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, ...(r.checked_in ? { background: 'var(--green-light)', color: 'var(--green-text)' } : { background: 'var(--blue-light)', color: 'var(--blue)' }) }}>
                      {r.checked_in ? '✓ Checked in' : 'Confirmed'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  )
}

function HeroStat({ label, value, icon }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <span style={{ fontSize: '1.1rem' }}>{icon}</span>
      <div>
        <p style={{ fontSize: '0.72rem', color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
        <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text)' }}>{value}</p>
      </div>
    </div>
  )
}

function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <div style={{ width: '28px', height: '28px', border: '3px solid var(--border)', borderTopColor: 'var(--green)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
    </div>
  )
}

const styles = {
  editBtn: { padding: '8px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.825rem', fontWeight: 600, cursor: 'pointer', color: 'var(--text2)' },
  checkinBtn: { padding: '8px 16px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontSize: '0.825rem', fontWeight: 600, cursor: 'pointer' },
  hero: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', marginBottom: '1.25rem', overflow: 'hidden', boxShadow: 'var(--shadow)' },
  heroContent: { padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' },
  heroGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: '1.25rem 2.5rem' },
  badge: { padding: '4px 12px', borderRadius: '99px', fontSize: '0.78rem', fontWeight: 700, alignSelf: 'flex-start' },
  descBox: { padding: '1.25rem 1.5rem' },
  descLabel: { fontSize: '0.72rem', fontWeight: 700, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' },
  desc: { fontSize: '0.875rem', color: 'var(--text2)', lineHeight: 1.65 },
  tableCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow)' },
  tableHeader: { padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' },
  tableTitle: { fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' },
  count: { background: 'var(--surface2)', color: 'var(--text3)', fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '99px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '10px 16px', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', background: 'var(--surface2)' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '12px 16px', fontSize: '0.875rem', color: 'var(--text2)' },
  empty: { padding: '2.5rem', textAlign: 'center', color: 'var(--text4)', fontSize: '0.875rem' },
}
