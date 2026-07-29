import { useEffect, useState } from 'react'
import { useUsers } from '../../users/hooks/useUsers'
import { useToastStore } from '../../../shared/store/toastStore'
import { useTasksUiStore } from '../../../store/tasksUiStore'
import { useTask } from '../hooks/useTask'
import { useUpdateTask } from '../hooks/useUpdateTask'

const TaskEditForm = ({
    task,
    assignee,
    close,
    page,
    completed,
}: {
    task: NonNullable<ReturnType<typeof useTask>['data']>
    assignee: { firstName: string; lastName: string } | undefined
    close: () => void
    page: number
    completed: boolean | null
}) => {
    const { mutate, isPending } = useUpdateTask()
    const [title, setTitle] = useState(task.todo)
    const [completedValue, setCompletedValue] = useState(task.completed)
    const pushToast = useToastStore((state) => state.push)

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!title.trim()) return

        const variables = {
            id: task.id,
            payload: { todo: title.trim(), completed: completedValue },
            page,
            filter: completed,
        }

        mutate(variables, {
            onSuccess: close,
            onError: (error) => {
                pushToast({
                    title: 'Couldn’t save the task',
                    description: error.message,
                    actionLabel: 'Try again',
                    onAction: () => mutate(variables),
                })
            },
        })
    }

    return (
        <section className='modal' role='dialog' aria-modal='true' aria-labelledby='edit-task-title'>
            <header className='modal-header'>
                <div>
                    <h2 id='edit-task-title'>Edit task #{task.id}</h2>
                    <p>Update the title or move this task to completed.</p>
                </div>
                <button className='modal-close' type='button' onClick={close} aria-label='Close'>×</button>
            </header>
            <form onSubmit={submit}>
                <div className='modal-body'>
                    <div className='form-field'>
                        <label htmlFor='edit-task-name'>Task title</label>
                        <textarea
                            className='form-control'
                            id='edit-task-name'
                            value={title}
                            autoFocus
                            minLength={3}
                            onChange={(event) => setTitle(event.target.value)}
                        />
                    </div>
                    <label className='checkbox-field'>
                        <input type='checkbox' checked={completedValue} onChange={(event) => setCompletedValue(event.target.checked)} />
                        Mark this task as completed
                    </label>
                    <div>
                        <span className='form-label'>Assignee</span>
                        <div className='assignee-preview'>
                            <span className='avatar'>{assignee ? `${assignee.firstName[0]}${assignee.lastName[0]}` : '—'}</span>
                            <span>{assignee ? `${assignee.firstName} ${assignee.lastName}` : 'Unassigned'}</span>
                        </div>
                    </div>
                </div>
                <footer className='modal-footer'>
                    <button className='secondary-button' type='button' onClick={close}>Cancel</button>
                    <button className='primary-button' type='submit' disabled={isPending || title.trim().length < 3}>
                        {isPending ? 'Saving…' : 'Save changes'}
                    </button>
                </footer>
            </form>
        </section>
    )
}

export const TaskDetail = () => {
    const { editingTaskId, setEditingTaskId, page, completed } = useTasksUiStore()
    const { data: task, isLoading, isError, error, refetch } = useTask(editingTaskId)
    const { data: usersData } = useUsers()
    const close = () => setEditingTaskId(null)

    useEffect(() => {
        if (!editingTaskId) return
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') close()
        }
        document.addEventListener('keydown', closeOnEscape)
        return () => document.removeEventListener('keydown', closeOnEscape)
    })

    if (!editingTaskId) return null

    const content = () => {
        if (isLoading) {
            return (
                <section className='modal' role='dialog' aria-modal='true'>
                    <div className='skeleton' aria-label='Loading task'>
                        <div className='skeleton-line' />
                        <div className='skeleton-line' />
                        <div className='skeleton-line' />
                    </div>
                </section>
            )
        }

        if (isError) {
            return (
                <section className='modal' role='dialog' aria-modal='true'>
                    <div className='error-state'>
                        <div className='error-state-content'>
                            <span className='empty-icon'>!</span>
                            <h3>Task couldn’t be loaded</h3>
                            <p>{error?.message}</p>
                            <div>
                                <button className='primary-button' type='button' onClick={() => refetch()}>Try again</button>
                                <button className='ghost-button' type='button' onClick={close}>Close</button>
                            </div>
                        </div>
                    </div>
                </section>
            )
        }

        if (!task) return null
        const assignee = usersData?.users.find((user) => user.id === task.userId)

        return (
            <TaskEditForm
                key={task.id}
                task={task}
                assignee={assignee ? { firstName: assignee.firstName, lastName: assignee.lastName } : undefined}
                close={close}
                page={page}
                completed={completed}
            />
        )
    }

    return (
        <div className='modal-backdrop' role='presentation' onMouseDown={(event) => {
            if (event.target === event.currentTarget) close()
        }}>
            {content()}
        </div>
    )
}
