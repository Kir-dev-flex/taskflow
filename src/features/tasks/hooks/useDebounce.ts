import { useEffect, useState } from 'react'

export const useDebounce = (value: string, delay:number) => {
    const [ debouncedValue, setDebouncedValue ] = useState(value)

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value)
        }, delay)

        return () => {
            clearTimeout(timer) // по возобновлению печати очищаю старые таймеры
        }
    }, [value, delay])

    return debouncedValue
}