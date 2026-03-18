import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await signIn(email, password)
    if (error) { setError(error.message); setLoading(false); return }
    // redirect based on role — profile loads async so slight delay
    setTimeout(() => {
      navigate(isAdmin ? '/admin/dashboard' : '/user/dashboard')
    }, 300)
  }

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.leftInner}>
          <div style={styles.brand}>
            <div style={styles.brandIcon}>E</div>
            <div>
              <p style={styles.brandName}>EventMi</p>
              <p style={styles.brandTagline}>Campus Event System</p>
            </div>
          </div>
          <h1 style={styles.headline}>Manage and attend<br />campus events</h1>
          <p style={styles.sub}>Sign in to register for events, view your tickets, and stay updated on campus activities.</p>
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <h2 style={styles.title}>Welcome back</h2>
          <p style={styles.desc}>Sign in to your account to continue</p>

          <form style={styles.form} onSubmit={handleSubmit}>
            <Field label="Email address">
              <input style={styles.input} type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@email.com" required />
            </Field>
            <Field label="Password">
              <input style={styles.input} type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required />
            </Field>

            {error && (
              <div style={styles.errorBox}>
                <span>⚠</span> {error}
              </div>
            )}

            <button style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
              type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p style={styles.footer}>
            Don't have an account?{' '}
            <Link to="/register" style={styles.link}>Create one</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text2)' }}>{label}</label>
      {children}
    </div>
  )
}

const styles = {
  page: { display: 'flex', minHeight: '100vh' },
  left: {
    flex: 1, background: 'var(--green)',
    display: 'flex', alignItems: 'center',
    padding: '3rem',
  },
  leftInner: { maxWidth: '380px' },
  brand: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '3rem' },
  brandIcon: {
    width: '42px', height: '42px', borderRadius: '10px',
    background: 'var(--gold)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 800, fontSize: '1.2rem',
  },
  brandName: { fontSize: '1.1rem', fontWeight: 700, color: '#fff' },
  brandTagline: { fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', marginTop: '1px' },
  headline: { fontSize: '2.4rem', fontWeight: 800, color: '#fff', lineHeight: 1.2, marginBottom: '1rem' },
  sub: { fontSize: '1rem', color: 'rgba(255,255,255,0.65)', lineHeight: 1.6 },
  right: {
    width: '480px', display: 'flex', alignItems: 'center',
    justifyContent: 'center', padding: '2rem',
    background: 'var(--bg)',
  },
  card: { width: '100%', maxWidth: '400px' },
  title: { fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' },
  desc: { fontSize: '0.875rem', color: 'var(--text3)', marginBottom: '1.75rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  input: {
    padding: '10px 14px', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', fontSize: '0.9rem', color: 'var(--text)',
    background: 'var(--surface)', width: '100%',
    transition: 'border-color 0.2s',
  },
  errorBox: {
    background: 'var(--red-light)', border: '1px solid #fca5a5',
    borderRadius: 'var(--radius)', padding: '10px 14px',
    fontSize: '0.825rem', color: 'var(--red)',
    display: 'flex', gap: '8px', alignItems: 'center',
  },
  btn: {
    padding: '12px', background: 'var(--green)', color: '#fff',
    border: 'none', borderRadius: 'var(--radius)',
    fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer',
    marginTop: '6px', transition: 'opacity 0.2s',
  },
  footer: { marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text3)', textAlign: 'center' },
  link: { color: 'var(--green)', fontWeight: 600 },
}
