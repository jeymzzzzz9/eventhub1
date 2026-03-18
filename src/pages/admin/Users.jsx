import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Layout from '../../components/Layout'
import { PageHeader } from './Dashboard'

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [updating, setUpdating] = useState(null)

  useEffect(() => {
    supabase.from('profiles').select('*').order('created_at', { ascending: false })
      .then(({ data }) => { setUsers(data || []); setLoading(false) })
  }, [])

  const toggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin'
    if (!confirm(`Change this user's role to ${newRole}?`)) return
    setUpdating(userId)
    await supabase.from('profiles').update({ role: newRole }).eq('id', userId)
    setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u))
    setUpdating(null)
  }

  const filtered = users.filter(u => {
    const q = search.toLowerCase()
    return u.full_name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
  })

  return (
    <Layout>
      <PageHeader title="Users" subtitle="Manage all registered users and their roles." />

      <div style={styles.filterRow}>
        <input style={styles.search} placeholder="Search by name or email…"
          value={search} onChange={e => setSearch(e.target.value)} />
        <span style={styles.count}>{filtered.length} users</span>
      </div>

      <div style={styles.tableCard}>
        {loading ? <LoadingRows /> : filtered.length === 0 ? (
          <p style={styles.empty}>No users found.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {['User', 'Role', 'Joined', 'Actions'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={styles.userCell}>
                      <div style={{ ...styles.avatar, background: u.role === 'admin' ? 'var(--gold-light)' : 'var(--green-light)', color: u.role === 'admin' ? 'var(--gold-text)' : 'var(--green-text)' }}>
                        {u.full_name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <p style={styles.name}>{u.full_name || '—'}</p>
                        <p style={styles.email}>{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span style={{ ...styles.roleBadge, ...(u.role === 'admin' ? styles.adminBadge : styles.userBadge) }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={styles.td}>{new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  <td style={styles.td}>
                    <button
                      style={{ ...styles.actionBtn, opacity: updating === u.id ? 0.6 : 1 }}
                      onClick={() => toggleRole(u.id, u.role)}
                      disabled={updating === u.id}>
                      {updating === u.id ? '…' : u.role === 'admin' ? 'Make User' : 'Make Admin'}
                    </button>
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
        <div key={i} style={{ height: '52px', background: 'var(--surface2)', borderRadius: '6px', animation: 'pulse 1.5s ease infinite' }} />
      ))}
    </div>
  )
}

const styles = {
  filterRow: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem', justifyContent: 'space-between' },
  search: { padding: '8px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem', width: '280px', background: 'var(--surface)' },
  count: { fontSize: '0.825rem', color: 'var(--text3)' },
  tableCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '10px 16px', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'left', background: 'var(--surface2)' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '12px 16px', fontSize: '0.875rem', color: 'var(--text2)' },
  userCell: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 },
  name: { fontWeight: 600, fontSize: '0.875rem' },
  email: { fontSize: '0.78rem', color: 'var(--text3)' },
  roleBadge: { padding: '3px 10px', borderRadius: '99px', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' },
  adminBadge: { background: 'var(--gold-light)', color: 'var(--gold-text)' },
  userBadge: { background: 'var(--blue-light)', color: 'var(--blue)' },
  actionBtn: { padding: '5px 12px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', color: 'var(--text2)' },
  empty: { padding: '3rem', textAlign: 'center', color: 'var(--text4)' },
}
