import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [form, setForm] = useState({ full_name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { setError('Passwords do not match'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setError(''); setLoading(true)
    const { error } = await signUp(form.email, form.password, form.full_name)
    if (error) { setError(error.message); setLoading(false); return }
    navigate('/user/dashboard')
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
          <h1 style={styles.headline}>Join the campus<br />community</h1>
          <p style={styles.sub}>Create your account to discover events, register, and manage your campus activities.</p>
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <h2 style={styles.title}>Create account</h2>
          <p style={styles.desc}>Fill in your details to get started</p>

          <form style={styles.form} onSubmit={handleSubmit}>
            {[
              { key: 'full_name', label: 'Full Name', type: 'text', placeholder: 'Juan dela Cruz' },
              { key: 'email', label: 'Email address', type: 'email', placeholder: 'you@email.com' },
              { key: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
              { key: 'confirm', label: 'Confirm password', type: 'password', placeholder: '••••••••' },
            ].map(f => (
              <div key={f.key} style={styles.field}>
                <label style={styles.label}>{f.label}</label>
                <input style={styles.input} type={f.type} value={form[f.key]}
                  onChange={set(f.key)} placeholder={f.placeholder} required />
              </div>
            ))}

            {error && (
              <div style={styles.errorBox}><span>⚠</span> {error}</div>
            )}

            <button style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
              type="submit" disabled={loading}>
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p style={styles.footer}>
            Already have an account?{' '}
            <Link to="/login" style={styles.link}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: { display: 'flex', minHeight: '100vh' },
  left: { flex: 1, background: 'var(--green)', display: 'flex', alignItems: 'center', padding: '3rem' },
  leftInner: { maxWidth: '380px' },
  brand: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '3rem' },
  brandIcon: { width: '42px', height: '42px', borderRadius: '10px', background: 'var(--gold)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.2rem' },
  brandName: { fontSize: '1.1rem', fontWeight: 700, color: '#fff' },
  brandTagline: { fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', marginTop: '1px' },
  headline: { fontSize: '2.4rem', fontWeight: 800, color: '#fff', lineHeight: 1.2, marginBottom: '1rem' },
  sub: { fontSize: '1rem', color: 'rgba(255,255,255,0.65)', lineHeight: 1.6 },
  right: { width: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--bg)' },
  card: { width: '100%', maxWidth: '420px' },
  title: { fontSize: '1.5rem', fontWeight: 800, marginBottom: '4px' },
  desc: { fontSize: '0.875rem', color: 'var(--text3)', marginBottom: '1.75rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '0.825rem', fontWeight: 600, color: 'var(--text2)' },
  input: { padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.9rem', color: 'var(--text)', background: 'var(--surface)', width: '100%' },
  errorBox: { background: 'var(--red-light)', border: '1px solid #fca5a5', borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: '0.825rem', color: 'var(--red)', display: 'flex', gap: '8px', alignItems: 'center' },
  btn: { padding: '12px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', marginTop: '6px' },
  footer: { marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text3)', textAlign: 'center' },
  link: { color: 'var(--green)', fontWeight: 600 },
}
