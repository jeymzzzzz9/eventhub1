import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import Layout from '../../components/Layout'

export default function Dashboard() {
  const [stats, setStats] = useState({ events: 0, registrations: 0, users: 0, checkins: 0 })
  const [recentEvents, setRecentEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      supabase.from('events').select('*', { count: 'exact', head: true }),
      supabase.from('registrations').select('*', { count: 'exact', head: true }),
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'user'),
      supabase.from('registrations').select('*', { count: 'exact', head: true }).eq('checked_in', true),
      supabase.from('events').select('*').order('created_at', { ascending: false }).limit(5),
    ]).then(([ev, reg, usr, ci, recent]) => {
      setStats({
        events: ev.count || 0,
        registrations: reg.count || 0,
        users: usr.count || 0,
        checkins: ci.count || 0,
      })
      setRecentEvents(recent.data || [])
      setLoading(false)
    })
  }, [])

  const statCards = [
    { label: 'Total Events', value: stats.events, icon: '📅', color: 'var(--blue-light)', text: 'var(--blue)' },
    { label: 'Registrations', value: stats.registrations, icon: '🎫', color: '#f3e8ff', text: '#7c3aed' },
    { label: 'Students', value: stats.users, icon: '👥', color: 'var(--gold-light)', text: 'var(--gold)' },
    { label: 'Checked In', value: stats.checkins, icon: '✅', color: 'var(--green-light)', text: 'var(--green)' },
  ]

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const statusStyle = (s) => s === 'published'
    ? { background: 'var(--green-light)', color: 'var(--green-text)' }
    : s === 'cancelled'
    ? { background: 'var(--red-light)', color: 'var(--red)' }
    : { background: 'var(--surface2)', color: 'var(--text3)' }

  return (
    <Layout>
      <PageHeader title="Dashboard" subtitle="Welcome back, here's what's happening." />

      {loading ? <Spinner /> : (
        <>
          {/* Stat cards */}
          <div style={styles.statsGrid}>
            {statCards.map(s => (
              <div key={s.label} style={{ ...styles.statCard, background: s.color }}>
                <div style={styles.statTop}>
                  <span style={styles.statIcon}>{s.icon}</span>
                  <span style={{ ...styles.statValue, color: s.text }}>{s.value}</span>
                </div>
                <p style={styles.statLabel}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div style={styles.actionsRow}>
            <button style={styles.primaryBtn} onClick={() => navigate('/admin/events/new')}>
              + Create Event
            </button>
            <button style={styles.outlineBtn} onClick={() => navigate('/admin/registrations')}>
              View Registrations
            </button>
            <button style={styles.outlineBtn} onClick={() => navigate('/admin/check-in')}>
              Launch Check-In
            </button>
          </div>

          {/* Recent events */}
          <div style={styles.tableCard}>
            <div style={styles.tableHeader}>
              <h3 style={styles.tableTitle}>Recent Events</h3>
              <button style={styles.viewAll} onClick={() => navigate('/admin/events')}>View all →</button>
            </div>
            <table style={styles.table}>
              <thead>
                <tr>
                  {['Title', 'Date', 'Location', 'Capacity', 'Status'].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentEvents.map(ev => (
                  <tr key={ev.id} style={styles.tr} onClick={() => navigate(`/admin/events/${ev.id}`)}>
                    <td style={{ ...styles.td, fontWeight: 600 }}>{ev.title}</td>
                    <td style={styles.td}>{formatDate(ev.date)}</td>
                    <td style={styles.td}>{ev.location}</td>
                    <td style={styles.td}>{ev.capacity ?? '—'}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, ...statusStyle(ev.status) }}>{ev.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Layout>
  )
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)', marginBottom: '2px' }}>{title}</h1>
        {subtitle && <p style={{ fontSize: '0.875rem', color: 'var(--text3)' }}>{subtitle}</p>}
      </div>
      {action && action}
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
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.25rem' },
  statCard: { borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.5rem' },
  statTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  statIcon: { fontSize: '1.3rem' },
  statValue: { fontSize: '2rem', fontWeight: 800 },
  statLabel: { fontSize: '0.825rem', fontWeight: 500, color: 'var(--text3)' },
  actionsRow: { display: 'flex', gap: '10px', marginBottom: '1.5rem', flexWrap: 'wrap' },
  primaryBtn: { padding: '9px 18px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' },
  outlineBtn: { padding: '9px 18px', background: 'var(--surface)', color: 'var(--text2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' },
  tableCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow)' },
  tableHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' },
  tableTitle: { fontSize: '0.95rem', fontWeight: 700 },
  viewAll: { background: 'none', border: 'none', color: 'var(--green)', fontWeight: 600, fontSize: '0.825rem', cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '10px 16px', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', background: 'var(--surface2)' },
  tr: { borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.1s' },
  td: { padding: '12px 16px', fontSize: '0.875rem', color: 'var(--text2)' },
  badge: { padding: '3px 9px', borderRadius: '99px', fontSize: '0.72rem', fontWeight: 600 },
}
