import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ADMIN_LINKS = [
  { to: '/admin/dashboard', icon: '⬛', label: 'Dashboard' },
  { to: '/admin/events', icon: '📅', label: 'Manage Events' },
  { to: '/admin/registrations', icon: '🎫', label: 'Registrations' },
  { to: '/admin/users', icon: '👥', label: 'Users' },
  { to: '/admin/check-in', icon: '✅', label: 'Check-In' },
]

export default function Sidebar() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <aside style={styles.sidebar}>
      {/* Brand */}
      <div style={styles.brand}>
        <div style={styles.brandIcon}>E</div>
        <div>
          <p style={styles.brandName}>EventMi</p>
          <p style={styles.brandRole}>Admin Portal</p>
        </div>
      </div>

      {/* Nav */}
      <nav style={styles.nav}>
        <p style={styles.navSection}>MAIN MENU</p>
        {ADMIN_LINKS.map(link => (
          <NavLink key={link.to} to={link.to} style={navStyle}>
            <span style={styles.linkIcon}>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div style={styles.userSection}>
        <div style={styles.divider} />
        <div style={styles.userRow}>
          <div style={styles.avatar}>{initials}</div>
          <div style={styles.userInfo}>
            <p style={styles.userName}>{profile?.full_name || 'Admin'}</p>
            <p style={styles.userEmail}>{profile?.email}</p>
          </div>
        </div>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          ↩ Sign out
        </button>
      </div>
    </aside>
  )
}

const navStyle = ({ isActive }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '9px 14px',
  borderRadius: '8px',
  fontSize: '0.875rem',
  fontWeight: isActive ? 600 : 400,
  color: isActive ? '#fff' : 'rgba(255,255,255,0.65)',
  background: isActive ? 'rgba(255,255,255,0.14)' : 'transparent',
  transition: 'all 0.15s',
  marginBottom: '2px',
})

const styles = {
  sidebar: {
    width: 'var(--sidebar-w)',
    minWidth: 'var(--sidebar-w)',
    background: 'var(--green)',
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    position: 'sticky',
    top: 0,
    padding: '0 12px',
    overflowY: 'auto',
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '20px 4px 18px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    marginBottom: '16px',
  },
  brandIcon: {
    width: '34px', height: '34px', borderRadius: '8px',
    background: 'var(--gold)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 800, fontSize: '1rem',
  },
  brandName: { fontSize: '1rem', fontWeight: 700, color: '#fff' },
  brandRole: { fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', marginTop: '1px' },
  nav: { flex: 1 },
  navSection: {
    fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.08em',
    color: 'rgba(255,255,255,0.35)', padding: '0 14px 8px',
  },
  linkIcon: { fontSize: '0.9rem', width: '18px', textAlign: 'center' },
  userSection: { paddingBottom: '16px' },
  divider: { height: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 4px 14px' },
  userRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '0 4px 12px' },
  avatar: {
    width: '34px', height: '34px', borderRadius: '50%',
    background: 'rgba(255,255,255,0.15)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: '0.8rem', color: '#fff', flexShrink: 0,
  },
  userInfo: { flex: 1, minWidth: 0 },
  userName: { fontSize: '0.8rem', fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  userEmail: { fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  logoutBtn: {
    width: '100%', padding: '8px 14px',
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '8px', color: 'rgba(255,255,255,0.7)',
    fontSize: '0.825rem', textAlign: 'left', cursor: 'pointer',
    transition: 'all 0.15s',
  },
}
