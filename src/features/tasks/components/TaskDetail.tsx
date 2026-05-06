import { useState } from 'react'
import { useUsers } from '../../users/hooks/useUsers'
import { useUpdateTask } from '../hooks/useUpdateTask'
import { useTask } from '../hooks/useTask'
import { useTasksUiStore } from '../../../store/tasksUiStore'
import { useToastStore } from '../../../shared/store/toastStore'

const TaskEditForm = ({
    task,
    assignee,
    setEditingTaskId,
    page,
    completed,
}: {
    task: NonNullable<ReturnType<typeof useTask>['data']>
    assignee: { firstName: string; lastName: string } | undefined
    setEditingTaskId: (value: number | null) => void
    page: number
    completed: boolean | null
}) => {
    const { mutate, isPending } = useUpdateTask()
    const [title, setTitle] = useState(task.todo)
    const [completedValue, setCompletedValue] = useState(task.completed)
    const pushToast = useToastStore((s) => s.push)

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        mutate(
            {
                id: task.id,
                payload: {
                    todo: title,
                    completed: completedValue,
                },
                page,
                filter: completed,
            },
            {
                onSuccess: () => {
                    setEditingTaskId(null)
                },
                onError: (err) => {
                    pushToast({
                        title: 'Ошибка сохранения задачи',
                        description: err.message,
                        actionLabel: 'Повторить',
                        onAction: () => mutate({
                            id: task.id,
                            payload: {
                                todo: title,
                                completed: completedValue,
                            },
                            page,
                            filter: completed,
                        }),
                    })
                },
            }
        )
    }

    return (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ backgroundColor: '#fff', padding: 24, minWidth: 320 }}>
                <button type='button' onClick={() => setEditingTaskId(null)}>Закрыть</button>
                <h2>Задача {task.id}</h2>
                <form onSubmit={handleSubmit}>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} />
                    <label>
                        <input
                            type='checkbox'
                            checked={completedValue}
                            onChange={(e) => setCompletedValue(e.target.checked)}
                        />
                        Выполнена
                    </label>
                    <p>{assignee ? `Исполнитель: ${assignee.firstName} ${assignee.lastName}` : 'Исполнитель не назначен'}</p>
                    <button type='submit' disabled={isPending}>Сохранить</button>
                </form>
            </div>
        </div>
    )
}

export const TaskDetail = () => {
    const { editingTaskId, setEditingTaskId, page, completed } = useTasksUiStore()
    const { data: task, isLoading, isError, error, refetch } = useTask(editingTaskId)
    const { data: usersData } = useUsers()

    if (!editingTaskId) return null

    if (isLoading) {
        return (
            <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ backgroundColor: '#fff', padding: 24, minWidth: 320 }}>Загрузка...</div>
            </div>
        )
    }

    if (isError) {
        return (
            <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ backgroundColor: '#fff', padding: 24, minWidth: 320 }}>
                    Ошибка: {error?.message}
                    <button type='button' onClick={() => refetch()}>Повторить</button>
                    <button type='button' onClick={() => setEditingTaskId(null)}>Закрыть</button>
                </div>
            </div>
        )
    }

    const assignee = usersData?.users.find((user) => user.id === task?.userId)

    if (!task) return null

    return (
        <TaskEditForm
            key={task.id}
            task={task}
            assignee={assignee ? { firstName: assignee.firstName, lastName: assignee.lastName } : undefined}
            setEditingTaskId={setEditingTaskId}
            page={page}
            completed={completed}
        />
    )
}
