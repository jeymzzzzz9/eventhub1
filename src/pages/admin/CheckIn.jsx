import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import Layout from '../../components/Layout'
import { PageHeader } from './Dashboard'
import jsQR from 'jsqr'

export default function CheckIn() {
  const [searchParams] = useSearchParams()
  const eventId = searchParams.get('event')
  const [events, setEvents] = useState([])
  const [selectedEvent, setSelectedEvent] = useState(eventId || '')
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState(null)
  const [recentCheckins, setRecentCheckins] = useState([])
  const [manualId, setManualId] = useState('')
  const videoRef = useRef()
  const canvasRef = useRef()
  const streamRef = useRef()
  const rafRef = useRef()

  useEffect(() => {
    supabase.from('events').select('id, title').eq('status', 'published').order('date')
      .then(({ data }) => setEvents(data || []))
  }, [])

  useEffect(() => {
    if (selectedEvent) fetchRecentCheckins()
  }, [selectedEvent])

  const fetchRecentCheckins = async () => {
    const { data } = await supabase.from('registrations')
      .select('*, profiles(*)')
      .eq('event_id', selectedEvent)
      .eq('checked_in', true)
      .order('checked_in_at', { ascending: false })
      .limit(8)
    setRecentCheckins(data || [])
  }

  const startScanner = async () => {
    if (!selectedEvent) { setResult({ ok: false, msg: 'Please select an event first.' }); return }
    setResult(null); setScanning(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      streamRef.current = stream
      videoRef.current.srcObject = stream
      videoRef.current.play()
      rafRef.current = requestAnimationFrame(tick)
    } catch {
      setResult({ ok: false, msg: 'Camera access denied.' })
      setScanning(false)
    }
  }

  const stopScanner = () => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    setScanning(false)
  }

  const tick = () => {
    const v = videoRef.current, c = canvasRef.current
    if (!v || !c || v.readyState !== v.HAVE_ENOUGH_DATA) { rafRef.current = requestAnimationFrame(tick); return }
    c.width = v.videoWidth; c.height = v.videoHeight
    const ctx = c.getContext('2d')
    ctx.drawImage(v, 0, 0)
    const img = ctx.getImageData(0, 0, c.width, c.height)
    const code = jsQR(img.data, img.width, img.height)
    if (code) { stopScanner(); processCheckIn(code.data) }
    else rafRef.current = requestAnimationFrame(tick)
  }

  const processCheckIn = async (regId) => {
    const trimmed = regId.trim()
    const { data: reg, error } = await supabase.from('registrations')
      .select('*, profiles(*)')
      .eq('id', trimmed)
      .eq('event_id', selectedEvent)
      .single()

    if (error || !reg) { setResult({ ok: false, msg: 'Ticket not found for this event.' }); return }
    if (reg.checked_in) { setResult({ ok: false, name: reg.profiles?.full_name, msg: 'Already checked in.' }); return }

    await supabase.from('registrations')
      .update({ checked_in: true, checked_in_at: new Date().toISOString() })
      .eq('id', trimmed)

    setResult({ ok: true, name: reg.profiles?.full_name, msg: 'Check-in successful!' })
    fetchRecentCheckins()
  }

  return (
    <Layout>
      <PageHeader title="Check-In Desk" subtitle="Scan QR codes to check in attendees." />

      {/* Event selector */}
      <div style={styles.selectorRow}>
        <label style={styles.selectorLabel}>Event</label>
        <select style={styles.selector} value={selectedEvent} onChange={e => setSelectedEvent(e.target.value)}>
          <option value="">— Select an event —</option>
          {events.map(ev => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
        </select>
      </div>

      <div style={styles.grid}>
        {/* Scanner */}
        <div style={styles.scannerCard}>
          <div style={styles.camBox}>
            {scanning ? (
              <>
                <video ref={videoRef} style={styles.video} muted playsInline />
                <canvas ref={canvasRef} style={{ display: 'none' }} />
                <div style={styles.scanLine} />
                <div style={styles.corner} />
              </>
            ) : (
              <div style={styles.placeholder}>
                <span style={{ fontSize: '3rem', display: 'block', marginBottom: '12px' }}>📷</span>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.875rem' }}>Camera inactive</p>
              </div>
            )}
          </div>

          <div style={styles.scanBtns}>
            {!scanning ? (
              <button style={styles.startBtn} onClick={startScanner}>Start Scanner</button>
            ) : (
              <button style={styles.stopBtn} onClick={stopScanner}>Stop Scanner</button>
            )}
          </div>

          {result && (
            <div style={{ ...styles.result, ...(result.ok ? styles.resultOk : styles.resultFail) }}>
              <span style={styles.resultIcon}>{result.ok ? '✓' : '✕'}</span>
              <div>
                {result.name && <p style={styles.resultName}>{result.name}</p>}
                <p style={styles.resultMsg}>{result.msg}</p>
              </div>
            </div>
          )}

          {/* Manual */}
          <div style={styles.manual}>
            <p style={styles.manualTitle}>Manual Check-In</p>
            <div style={styles.manualRow}>
              <input style={styles.manualInput} value={manualId}
                onChange={e => setManualId(e.target.value)}
                placeholder="Paste registration ID…"
                onKeyDown={e => { if (e.key === 'Enter') { processCheckIn(manualId); setManualId('') } }}
              />
              <button style={styles.manualBtn} onClick={() => { processCheckIn(manualId); setManualId('') }}>
                Go
              </button>
            </div>
          </div>
        </div>

        {/* Recent */}
        <div style={styles.recentCard}>
          <h3 style={styles.recentTitle}>Recent Check-Ins <span style={styles.countBadge}>{recentCheckins.length}</span></h3>
          {recentCheckins.length === 0 ? (
            <p style={styles.empty}>No check-ins yet.</p>
          ) : (
            <div style={styles.list}>
              {recentCheckins.map(r => (
                <div key={r.id} style={styles.listItem}>
                  <div style={styles.listAvatar}>{r.profiles?.full_name?.[0]?.toUpperCase() || '?'}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={styles.listName}>{r.profiles?.full_name}</p>
                    <p style={styles.listTime}>
                      {r.checked_in_at ? new Date(r.checked_in_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </p>
                  </div>
                  <span style={styles.checkmark}>✓</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}

const styles = {
  selectorRow: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' },
  selectorLabel: { fontSize: '0.875rem', fontWeight: 600, color: 'var(--text2)', whiteSpace: 'nowrap' },
  selector: { padding: '9px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.875rem', background: 'var(--surface)', minWidth: '300px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' },
  scannerCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' },
  camBox: { background: '#0a0a0a', borderRadius: '10px', aspectRatio: '4/3', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  video: { width: '100%', height: '100%', objectFit: 'cover' },
  scanLine: { position: 'absolute', left: '12%', right: '12%', height: '2px', background: 'var(--gold)', boxShadow: '0 0 10px var(--gold)', animation: 'scanAnim 2s linear infinite' },
  corner: { position: 'absolute', inset: '15%', border: '2px solid rgba(255,255,255,0.2)', borderRadius: '8px', pointerEvents: 'none' },
  placeholder: { textAlign: 'center' },
  scanBtns: { display: 'flex', gap: '10px' },
  startBtn: { flex: 1, padding: '11px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer' },
  stopBtn: { flex: 1, padding: '11px', background: 'var(--red)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer' },
  result: { borderRadius: 'var(--radius)', padding: '12px 16px', display: 'flex', gap: '12px', alignItems: 'center', border: '1px solid' },
  resultOk: { background: 'var(--green-light)', borderColor: '#86efac' },
  resultFail: { background: 'var(--red-light)', borderColor: '#fca5a5' },
  resultIcon: { fontSize: '1.1rem', fontWeight: 800 },
  resultName: { fontWeight: 700, fontSize: '0.9rem' },
  resultMsg: { fontSize: '0.82rem', color: 'var(--text3)', marginTop: '1px' },
  manual: { borderTop: '1px solid var(--border)', paddingTop: '1rem' },
  manualTitle: { fontSize: '0.78rem', fontWeight: 700, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' },
  manualRow: { display: 'flex', gap: '8px' },
  manualInput: { flex: 1, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.825rem', fontFamily: 'var(--mono)' },
  manualBtn: { padding: '8px 16px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontWeight: 700, fontSize: '0.825rem', cursor: 'pointer' },
  recentCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem' },
  recentTitle: { fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' },
  countBadge: { background: 'var(--surface2)', color: 'var(--text3)', fontSize: '0.75rem', fontWeight: 600, padding: '2px 8px', borderRadius: '99px' },
  empty: { color: 'var(--text4)', fontSize: '0.875rem' },
  list: { display: 'flex', flexDirection: 'column', gap: '6px' },
  listItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid var(--border)' },
  listAvatar: { width: '32px', height: '32px', borderRadius: '50%', background: 'var(--green-light)', color: 'var(--green-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 },
  listName: { fontSize: '0.875rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  listTime: { fontSize: '0.75rem', color: 'var(--text3)' },
  checkmark: { background: 'var(--green-light)', color: 'var(--green)', width: '22px', height: '22px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0 },
}
