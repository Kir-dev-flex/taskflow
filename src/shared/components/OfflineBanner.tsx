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
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                padding: '10px 12px',
                backgroundColor: '#b42318',
                color: '#fff',
                zIndex: 1100,
                textAlign: 'center',
                fontWeight: 600,
            }}
        >
            Нет соединения с интернетом. Данные могут быть неактуальны.
        </div>
    )
}

