import { create } from 'zustand'

type Toast = {
    id: string
    title: string
    description?: string
    actionLabel?: string
    onAction?: () => void
}

type ToastState = {
    toasts: Toast[]
    push: (toast: Omit<Toast, 'id'>) => string
    dismiss: (id: string) => void
    clear: () => void
}

const makeId = () =>
    (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`

export const useToastStore = create<ToastState>((set) => ({
    toasts: [],
    push: (toast) => {
        const id = makeId()
        set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }))
        return id
    },
    dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
    clear: () => set({ toasts: [] }),
}))
