import Sidebar from './Sidebar'

export default function Layout({ children }) {
  return (
    <div style={styles.layout}>
      <Sidebar />
      <main style={styles.main}>
        <div style={styles.inner}>
          {children}
        </div>
      </main>
    </div>
  )
}

const styles = {
  layout: {
    display: 'flex',
    minHeight: '100vh',
  },
  main: {
    flex: 1,
    background: 'var(--bg)',
    overflowY: 'auto',
    minWidth: 0,
  },
  inner: {
    padding: '2rem 2.5rem',
    maxWidth: '1200px',
    animation: 'fadeIn 0.2s ease',
  },
}
