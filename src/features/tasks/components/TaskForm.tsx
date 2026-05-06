import { useState } from "react"
import { useCreateTask } from "../hooks/useCreateTask"
import { useUsers } from "../../users/hooks/useUsers"
import { useTasksUiStore } from "../../../store/tasksUiStore"
import { useToastStore } from "../../../shared/store/toastStore"


export const TaskForm = () => {
    const [ value, setValue ] = useState('')  // НАверное rhf тут можно не подрубать, небольшая форма же
    const [ userId, setUserId ] = useState(1)
    const { mutate, isPending } = useCreateTask()
    const { data: usersData, isLoading: isUsersLoading } = useUsers()
    const { isCreateModalOpen, setIsCreateModalOpen } = useTasksUiStore()
    const pushToast = useToastStore((s) => s.push)

    const createHandler = (e: React.FormEvent) => {
        e.preventDefault()
        if (!value.trim()) return

        const variables = { // пушу новую таску, но из-за сервера она не покажется, однако все работает
            todo: value,
            completed: false,
            userId
        }

        mutate(variables, {
            onError: (err) => {
                pushToast({
                    title: 'Ошибка создания задачи',
                    description: err.message,
                    actionLabel: 'Повторить',
                    onAction: () => mutate(variables),
                })
            },
        })

        setValue('')
        setIsCreateModalOpen(false)
    }

    if (!isCreateModalOpen) return null

    return (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ backgroundColor: '#fff', padding: 24, borderRadius: 8, minWidth: 320 }}>
                <button type='button' onClick={() => setIsCreateModalOpen(false)}>Закрыть</button>
                <form onSubmit={createHandler}>
                    <input 
                    type="text" 
                    required 
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    />
                    <select value={userId} onChange={(e) => setUserId(Number(e.target.value))} disabled={isUsersLoading}>
                        {usersData?.users.map((user) => (
                            <option key={user.id} value={user.id}>
                                {user.firstName} {user.lastName}
                            </option>
                        ))}
                    </select>
                    <button type='submit' disabled={isPending}>Создать</button> 
                </form>
            </div>
        </div>
    )
}