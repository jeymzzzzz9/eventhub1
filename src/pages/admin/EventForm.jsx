import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import Layout from '../../components/Layout'
import { PageHeader } from './Dashboard'

const BLANK = { title: '', description: '', date: '', time: '', location: '', capacity: '', status: 'draft' }

export default function EventForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [form, setForm] = useState(BLANK)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEdit)
  const navigate = useNavigate()

  useEffect(() => {
    if (!isEdit) return
    supabase.from('events').select('*').eq('id', id).single()
      .then(({ data }) => {
        if (data) setForm({
          title: data.title || '',
          description: data.description || '',
          date: data.date || '',
          time: data.time?.slice(0, 5) || '',
          location: data.location || '',
          capacity: data.capacity?.toString() || '',
          status: data.status || 'draft',
        })
        setFetching(false)
      })
  }, [id])

  const set = (k) => (e) => {
    setForm(f => ({ ...f, [k]: e.target.value }))
    setErrors(er => ({ ...er, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required'
    if (!form.date) e.date = 'Date is required'
    if (!form.location.trim()) e.location = 'Location is required'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    const payload = {
      title: form.title, description: form.description,
      date: form.date, time: form.time || null,
      location: form.location,
      capacity: form.capacity ? parseInt(form.capacity) : null,
      status: form.status,
    }
    if (isEdit) {
      await supabase.from('events').update(payload).eq('id', id)
    } else {
      await supabase.from('events').insert(payload)
    }
    setLoading(false)
    navigate('/admin/events')
  }

  if (fetching) return <Layout><div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text3)' }}>Loading event…</div></Layout>

  return (
    <Layout>
      <PageHeader
        title={isEdit ? 'Edit Event' : 'New Event'}
        subtitle={isEdit ? 'Update event details.' : 'Create a new campus event.'}
      />

      <form onSubmit={handleSubmit} style={styles.form}>
        <Section title="📋 General Information">
          <div style={styles.grid2}>
            <Field label="Title *" error={errors.title} span={2}>
              <input style={inp(errors.title)} value={form.title} onChange={set('title')} placeholder="Event title" />
            </Field>
            <Field label="Date *" error={errors.date}>
              <input style={inp(errors.date)} type="date" value={form.date} onChange={set('date')} />
            </Field>
            <Field label="Time">
              <input style={inp()} type="time" value={form.time} onChange={set('time')} />
            </Field>
            <Field label="Location *" error={errors.location}>
              <input style={inp(errors.location)} value={form.location} onChange={set('location')} placeholder="Computer Laboratory 1" />
            </Field>
            <Field label="Capacity">
              <input style={inp()} type="number" value={form.capacity} onChange={set('capacity')} placeholder="50" min="1" />
            </Field>
            <Field label="Status">
              <select style={inp()} value={form.status} onChange={set('status')}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </Field>
          </div>
        </Section>

        <Section title="📝 Description">
          <textarea style={{ ...inp(), resize: 'vertical', minHeight: '140px', width: '100%' }}
            value={form.description} onChange={set('description')}
            placeholder="Describe the event for students…" />
        </Section>

        <div style={styles.actions}>
          <button type="submit" style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }} disabled={loading}>
            {loading ? 'Saving…' : isEdit ? 'Update Event' : 'Create Event'}
          </button>
          <button type="button" style={styles.cancelBtn} onClick={() => navigate('/admin/events')}>
            Cancel
          </button>
        </div>
      </form>
    </Layout>
  )
}

function Section({ title, children }) {
  return (
    <div style={secStyles.wrap}>
      <h3 style={secStyles.title}>{title}</h3>
      {children}
    </div>
  )
}

function Field({ label, error, children, span }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', gridColumn: span === 2 ? 'span 2' : undefined }}>
      <label style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text2)' }}>{label}</label>
      {children}
      {error && <span style={{ fontSize: '0.78rem', color: 'var(--red)' }}>{error}</span>}
    </div>
  )
}

const inp = (err) => ({
  padding: '9px 13px', border: `1px solid ${err ? 'var(--red)' : 'var(--border)'}`,
  borderRadius: 'var(--radius)', fontSize: '0.875rem', color: 'var(--text)',
  background: 'var(--surface)', width: '100%',
  transition: 'border-color 0.2s',
})

const secStyles = {
  wrap: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem' },
  title: { fontSize: '0.9rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text2)' },
}

const styles = {
  form: { maxWidth: '800px' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  actions: { display: 'flex', gap: '12px' },
  btn: { padding: '11px 28px', background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 'var(--radius)', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' },
  cancelBtn: { padding: '11px 24px', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text3)', borderRadius: 'var(--radius)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' },
}
