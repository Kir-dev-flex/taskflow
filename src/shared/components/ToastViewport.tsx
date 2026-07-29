import { useEffect } from 'react'
import { useToastStore } from '../store/toastStore'

export const ToastViewport = () => {
    const { toasts, dismiss } = useToastStore()

    useEffect(() => {
        if (toasts.length === 0) return
        const timers = toasts.map((toast) => window.setTimeout(() => dismiss(toast.id), 6000))
        return () => timers.forEach((id) => window.clearTimeout(id))
    }, [dismiss, toasts])

    if (toasts.length === 0) return null

    return (
        <div className='toast-viewport' aria-live='polite'>
            {toasts.map((toast) => (
                <article className='toast' key={toast.id}>
                    <div className='toast-header'>
                        <strong>{toast.title}</strong>
                        <button className='toast-close' type='button' onClick={() => dismiss(toast.id)} aria-label='Dismiss'>×</button>
                    </div>
                    {toast.description && <div className='toast-description'>{toast.description}</div>}
                    {toast.onAction && (
                        <button className='toast-action' type='button' onClick={() => {
                            dismiss(toast.id)
                            toast.onAction?.()
                        }}>
                            {toast.actionLabel ?? 'Try again'}
                        </button>
                    )}
                </article>
            ))}
        </div>
    )
}
