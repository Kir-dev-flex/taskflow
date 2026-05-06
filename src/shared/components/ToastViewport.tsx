import { useEffect } from 'react'
import { useToastStore } from '../store/toastStore'

export const ToastViewport = () => {
    const { toasts, dismiss } = useToastStore()

    useEffect(() => {
        if (toasts.length === 0) return

        const timers = toasts.map((t) =>
            window.setTimeout(() => dismiss(t.id), 6000)
        )

        return () => {
            timers.forEach((id) => window.clearTimeout(id))
        }
    }, [dismiss, toasts])

    if (toasts.length === 0) return null

    return (
        <div style={{ position: 'fixed', right: 16, bottom: 16, display: 'grid', gap: 12, zIndex: 1000 }}>
            {toasts.map((t) => (
                <div key={t.id} style={{ backgroundColor: '#111', color: '#fff', padding: 12, borderRadius: 8, minWidth: 280, maxWidth: 420 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                        <strong>{t.title}</strong>
                        <button type='button' onClick={() => dismiss(t.id)} style={{ background: 'transparent', color: '#fff', border: 0, cursor: 'pointer' }}>
                            ✕
                        </button>
                    </div>
                    {t.description ? <div style={{ marginTop: 6, opacity: 0.9 }}>{t.description}</div> : null}
                    {t.onAction ? (
                        <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                            <button
                                type='button'
                                onClick={() => {
                                    dismiss(t.id)
                                    t.onAction?.()
                                }}
                                style={{ backgroundColor: '#fff', color: '#111', border: 0, padding: '6px 10px', borderRadius: 6, cursor: 'pointer' }}
                            >
                                {t.actionLabel ?? 'Повторить'}
                            </button>
                        </div>
                    ) : null}
                </div>
            ))}
        </div>
    )
}

