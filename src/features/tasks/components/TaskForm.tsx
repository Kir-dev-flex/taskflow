import { useEffect, useState } from 'react'
import { useUsers } from '../../users/hooks/useUsers'
import { useToastStore } from '../../../shared/store/toastStore'
import { useTasksUiStore } from '../../../store/tasksUiStore'
import { useCreateTask } from '../hooks/useCreateTask'

export const TaskForm = () => {
    const [title, setTitle] = useState('')
    const [userId, setUserId] = useState(1)
    const { mutate, isPending } = useCreateTask()
    const { data: usersData, isLoading: isUsersLoading } = useUsers()
    const { isCreateModalOpen, setIsCreateModalOpen } = useTasksUiStore()
    const pushToast = useToastStore((state) => state.push)

    useEffect(() => {
        if (!isCreateModalOpen) return
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsCreateModalOpen(false)
        }
        document.addEventListener('keydown', closeOnEscape)
        return () => document.removeEventListener('keydown', closeOnEscape)
    }, [isCreateModalOpen, setIsCreateModalOpen])

    const createHandler = (event: React.FormEvent) => {
        event.preventDefault()
        if (!title.trim()) return

        const variables = {
            todo: title.trim(),
            completed: false,
            userId,
        }

        mutate(variables, {
            onError: (error) => {
                pushToast({
                    title: 'Couldn’t create the task',
                    description: error.message,
                    actionLabel: 'Try again',
                    onAction: () => mutate(variables),
                })
            },
        })

        setTitle('')
        setIsCreateModalOpen(false)
    }

    if (!isCreateModalOpen) return null

    return (
        <div className='modal-backdrop' role='presentation' onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsCreateModalOpen(false)
        }}>
            <section className='modal' role='dialog' aria-modal='true' aria-labelledby='create-task-title'>
                <header className='modal-header'>
                    <div>
                        <h2 id='create-task-title'>Create a new task</h2>
                        <p>Add the essentials now — you can update details later.</p>
                    </div>
                    <button className='modal-close' type='button' onClick={() => setIsCreateModalOpen(false)} aria-label='Close'>×</button>
                </header>

                <form onSubmit={createHandler}>
                    <div className='modal-body'>
                        <div className='form-field'>
                            <label htmlFor='task-title'>Task title</label>
                            <textarea
                                className='form-control'
                                id='task-title'
                                required
                                autoFocus
                                minLength={3}
                                value={title}
                                placeholder='What needs to be done?'
                                onChange={(event) => setTitle(event.target.value)}
                            />
                        </div>
                        <div className='form-field'>
                            <label htmlFor='task-assignee'>Assignee</label>
                            <select
                                className='form-control'
                                id='task-assignee'
                                value={userId}
                                onChange={(event) => setUserId(Number(event.target.value))}
                                disabled={isUsersLoading}
                            >
                                {usersData?.users.map((user) => (
                                    <option key={user.id} value={user.id}>{user.firstName} {user.lastName}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <footer className='modal-footer'>
                        <button className='secondary-button' type='button' onClick={() => setIsCreateModalOpen(false)}>Cancel</button>
                        <button className='primary-button' type='submit' disabled={isPending || title.trim().length < 3}>
                            {isPending ? 'Creating…' : 'Create task'}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    )
}
