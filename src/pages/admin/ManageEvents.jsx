import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import Layout from '../../components/Layout'
import { PageHeader } from './Dashboard'

export default function ManageEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const navigate = useNavigate()

  useEffect(() => { fetchEvents() }, [])

  const fetchEvents = async () => {
    const { data } = await supabase.from('events').select('*, registrations(count)').order('date', { ascending: false })
    setEvents(data || [])
    setLoading(false)
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!confirm('Delete this event? All registrations will also be removed.')) return
    await supabase.from('events').delete().eq('id', id)
    setEvents(events.filter(ev => ev.id !== id))
  }

  const filtered = events.filter(ev => {
    const matchSearch = ev.title.toLowerCase().includes(search.toLowerCase()) ||
      ev.location?.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || ev.status === filter
    return matchSearch && matchFilter
  })

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const statusStyle = (s) => s === 'published'
    ? { background: 'var(--green-light)', color: 'var(--green-text)' }
    : s === 'cancelled'
    ? { background: 'var(--red-light)', color: 'var(--red)' }
    : { background: 'var(--surface2)', color: 'var(--text3)' }

  return (
    <Layout>
      <PageHeader
        title="Manage Events"
        subtitle="Create, update, and monitor all campus events."
        action={
          <button style={styles.createBtn} onClick={() => navigate('/admin/events/new')}>
            + New Event
          </button>
        }
      />

      {/* Filters */}
      <div style={styles.filterRow}>
        <input style={styles.search} placeholder="Search events…" value={search}
          onChange={e => setSearch(e.target.value)} />
        <div style={styles.tabs}>
          {['all', 'draft', 'published', 'cancelled'].map(s => (
            <button key={s} style={{ ...styles.tab, ...(filter === s ? styles.tabActive : {}) }}
              onClick={() => setFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={styles.tableCard}>
        {loading ? <LoadingRows /> : filtered.length === 0 ? (
          <div style={styles.empty}>No events found.</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {['Title', 'Date', 'Location', 'Capacity', 'Registered', 'Status', ''].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(ev => (
                <tr key={ev.id} style={styles.tr} onClick={() => navigate(`/admin/events/${ev.id}`)}>
                  <td style={{ ...styles.td, fontWeight: 600, maxWidth: '220px' }}>
                    <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ev.title}
                    </span>
                  </td>
                  <td style={styles.td}>{formatDate(ev.date)}</td>
                  <td style={styles.td}>{ev.location}</td>
                  <td style={styles.td}>{ev.capacity ?? '—'}</td>
                  <td style={styles.td}>{ev.registrations?.[0]?.count ?? 0}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, ...statusStyle(ev.status) }}>{ev.status}</span>
                  </td>
                  <td style={{ ...styles.td, whiteSpace: 'nowrap' }} onClick={e => e.stopPropagation()}>
                    <button style={styles.editBtn} onClick={(e) => { e.stopPropagation(); navigate(`/admin/events/edit/${ev.id}`) }}>Edit</button>
                    <button style={styles.deleteBtn} onClick={(e) => handleDelete(ev.id, e)}>Delete</button>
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
      {[1,2,3,4].map(i => (
        <div key={i} style={{ height: '40px', background: 'var(--surface2)', borderRadius: '6px', animation: 'pulse 1.5s ease infinite' }} />
      ))}
    </div>
  )
}

const styles = {
  createBtn: { padding: '9px 18px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' },
  filterRow: { display: 'flex', gap: '12px', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' },
  search: { padding: '8px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem', width: '240px', background: 'var(--surface)' },
  tabs: { display: 'flex', gap: '4px', background: 'var(--surface2)', padding: '4px', borderRadius: '8px' },
  tab: { padding: '5px 14px', border: 'none', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 500, cursor: 'pointer', background: 'transparent', color: 'var(--text3)' },
  tabActive: { background: 'var(--surface)', color: 'var(--text)', fontWeight: 600, boxShadow: 'var(--shadow)' },
  tableCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '10px 16px', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', background: 'var(--surface2)', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.1s' },
  td: { padding: '12px 16px', fontSize: '0.875rem', color: 'var(--text2)' },
  badge: { padding: '3px 9px', borderRadius: '99px', fontSize: '0.72rem', fontWeight: 600, whiteSpace: 'nowrap' },
  editBtn: { padding: '4px 10px', background: 'var(--blue-light)', color: 'var(--blue)', border: 'none', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', marginRight: '6px' },
  deleteBtn: { padding: '4px 10px', background: 'var(--red-light)', color: 'var(--red)', border: 'none', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' },
  empty: { padding: '3rem', textAlign: 'center', color: 'var(--text4)', fontSize: '0.9rem' },
}
