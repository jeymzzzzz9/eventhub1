export default function Toast({ toasts, dismiss }) {
  if (!toasts?.length) return null

  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  }

  const colors = {
    success: { bg: '#f0fdf4', border: '#86efac', icon: '#16a34a', title: '#15803d' },
    error:   { bg: '#fef2f2', border: '#fca5a5', icon: '#dc2626', title: '#b91c1c' },
    warning: { bg: '#fffbeb', border: '#fcd34d', icon: '#d97706', title: '#b45309' },
    info:    { bg: '#eff6ff', border: '#93c5fd', icon: '#2563eb', title: '#1d4ed8' },
  }

  return (
    <div style={styles.container}>
      {toasts.map(t => {
        const c = colors[t.type] || colors.info
        return (
          <div key={t.id} style={{ ...styles.toast, background: c.bg, borderColor: c.border }}>
            <div style={{ ...styles.iconBubble, color: c.icon }}>{icons[t.type]}</div>
            <div style={styles.content}>
              {t.title && <p style={{ ...styles.title, color: c.title }}>{t.title}</p>}
              {t.message && <p style={styles.message}>{t.message}</p>}
            </div>
            <button style={styles.close} onClick={() => dismiss(t.id)}>×</button>
          </div>
        )
      })}
    </div>
  )
}

const styles = {
  container: {
    position: 'fixed', bottom: '24px', right: '24px',
    display: 'flex', flexDirection: 'column', gap: '10px',
    zIndex: 9999, maxWidth: '360px',
  },
  toast: {
    display: 'flex', alignItems: 'flex-start', gap: '12px',
    padding: '14px 16px', borderRadius: '10px',
    border: '1px solid', boxShadow: 'var(--shadow-md)',
    animation: 'slideIn 0.25s ease',
    minWidth: '280px',
  },
  iconBubble: { fontSize: '1rem', fontWeight: 700, marginTop: '1px', flexShrink: 0 },
  content: { flex: 1, minWidth: 0 },
  title: { fontSize: '0.875rem', fontWeight: 700, lineHeight: 1.3 },
  message: { fontSize: '0.82rem', color: 'var(--text3)', marginTop: '2px', lineHeight: 1.4 },
  close: {
    background: 'none', border: 'none', fontSize: '1.1rem',
    color: 'var(--text4)', cursor: 'pointer', flexShrink: 0,
    lineHeight: 1, padding: '0 2px',
  },
}
