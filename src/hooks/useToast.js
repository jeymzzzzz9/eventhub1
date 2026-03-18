import { useState, useCallback } from 'react'

export function useToast() {
  const [toasts, setToasts] = useState([])

  const toast = useCallback(({ type = 'info', title, message, duration = 4000 }) => {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev, { id, type, title, message }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, duration)
  }, [])

  const dismiss = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const success = (title, message) => toast({ type: 'success', title, message })
  const error = (title, message) => toast({ type: 'error', title, message })
  const info = (title, message) => toast({ type: 'info', title, message })
  const warning = (title, message) => toast({ type: 'warning', title, message })

  return { toasts, toast, dismiss, success, error, info, warning }
}
