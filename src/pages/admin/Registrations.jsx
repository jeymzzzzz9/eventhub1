import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Layout from '../../components/Layout'
import { PageHeader } from './Dashboard'

export default function Registrations() {
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    supabase.from('registrations')
      .select('*, profiles(*), events(*)')
      .order('created_at', { ascending: false })
      .then(({ data }) => { setRegistrations(data || []); setLoading(false) })
  }, [])

  const filtered = registrations.filter(r => {
    const q = search.toLowerCase()
    return (
      r.profiles?.full_name?.toLowerCase().includes(q) ||
      r.profiles?.email?.toLowerCase().includes(q) ||
      r.events?.title?.toLowerCase().includes(q)
    )
  })

  return (
    <Layout>
      <PageHeader title="Registrations" subtitle="All event registrations across the system." />

      <div style={styles.filterRow}>
        <input style={styles.search} placeholder="Search by name, email or event…"
          value={search} onChange={e => setSearch(e.target.value)} />
        <span style={styles.count}>{filtered.length} records</span>
      </div>

      <div style={styles.tableCard}>
        {loading ? <LoadingRows /> : filtered.length === 0 ? (
          <p style={styles.empty}>No registrations found.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {['Student', 'Event', 'Registered On', 'Check-In Status'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={styles.userCell}>
                      <div style={styles.avatar}>{r.profiles?.full_name?.[0]?.toUpperCase() || '?'}</div>
                      <div>
                        <p style={styles.name}>{r.profiles?.full_name || '—'}</p>
                        <p style={styles.email}>{r.profiles?.email || '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{r.events?.title || '—'}</p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text3)' }}>{r.events?.location}</p>
                  </td>
                  <td style={styles.td}>{new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  <td style={styles.td}>
                    {r.checked_in ? (
                      <span style={styles.checkedBadge}>✓ Checked In</span>
                    ) : (
                      <span style={styles.confirmedBadge}>Confirmed</span>
                    )}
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

function LoadingRows() {
  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {[1,2,3,4,5].map(i => (
        <div key={i} style={{ height: '44px', background: 'var(--surface2)', borderRadius: '6px', animation: 'pulse 1.5s ease infinite', animationDelay: `${i * 0.1}s` }} />
      ))}
    </div>
  )
}

const styles = {
  filterRow: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem', justifyContent: 'space-between' },
  search: { padding: '8px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem', width: '300px', background: 'var(--surface)' },
  count: { fontSize: '0.825rem', color: 'var(--text3)', fontWeight: 500 },
  tableCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '10px 16px', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', background: 'var(--surface2)' },
  tr: { borderBottom: '1px solid var(--border)', transition: 'background 0.1s' },
  td: { padding: '12px 16px', fontSize: '0.875rem', color: 'var(--text2)', verticalAlign: 'top' },
  userCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: { width: '32px', height: '32px', borderRadius: '50%', background: 'var(--green-light)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 },
  name: { fontWeight: 600, fontSize: '0.875rem' },
  email: { fontSize: '0.78rem', color: 'var(--text3)' },
  checkedBadge: { padding: '3px 9px', borderRadius: '99px', fontSize: '0.72rem', fontWeight: 600, background: 'var(--green-light)', color: 'var(--green-text)' },
  confirmedBadge: { padding: '3px 9px', borderRadius: '99px', fontSize: '0.72rem', fontWeight: 600, background: 'var(--blue-light)', color: 'var(--blue)' },
  empty: { padding: '3rem', textAlign: 'center', color: 'var(--text4)' },
}
