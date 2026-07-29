import { useEffect, useState } from 'react'

export const OfflineBanner = () => {
    const [isOnline, setIsOnline] = useState(() => navigator.onLine)

    useEffect(() => {
        const onOnline = () => setIsOnline(true)
        const onOffline = () => setIsOnline(false)
        window.addEventListener('online', onOnline)
        window.addEventListener('offline', onOffline)
        return () => {
            window.removeEventListener('online', onOnline)
            window.removeEventListener('offline', onOffline)
        }
    }, [])

    if (isOnline) return null

    return (
        <div className='offline-banner' role='status'>
            You’re offline. Some data may be out of date.
        </div>
    )
}
