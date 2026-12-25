import { create } from 'zustand'

let nextId = 0

export const useToast = create((set) => ({
  toasts: [],
  push: (type, message) => {
    const id = ++nextId
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, type, message }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4000)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export const toast = {
  success: (m) => useToast.getState().push('success', m),
  error: (m) => useToast.getState().push('error', m),
  info: (m) => useToast.getState().push('info', m),
}

/** Shows the outcome of a store action, which returns { error } when it refuses. */
export function toastResult(result, successMessage) {
  if (result?.error) toast.error(result.error)
  else toast.success(successMessage)
  return !result?.error
}
