import { useTasksUiStore } from '../../../store/tasksUiStore'
import { useTasks } from '../hooks/useTasks'
import { useEffect } from 'react'
import { useUpdateTask } from '../hooks/useUpdateTask'
import { useDebounce } from '../hooks/useDebounce'
import { useUsers } from '../../users/hooks/useUsers'
import { TaskDetail } from './TaskDetail'
import { useSearchParams } from 'react-router-dom'
import { useToastStore } from '../../../shared/store/toastStore'
import { useDeleteTask } from '../hooks/useDeleteTask'
import { usePrefetchNextTasksPage } from '../hooks/usePrefetchNextTasksPage'


export const TasksList = () => {
    const [searchParams, setSearchParams] = useSearchParams()

    // Сначала сделал на стейтах, чтобы поменять на Zustand и посмотреть наглядно что зачем куда почему и для чего
    // const [ page, setPage ] = useState(1)
    // const [ completed, setCompleted ] = useState<boolean | null>(null)

    const { mutate, isPending: isUpdatePending } = useUpdateTask()
    const { mutate: deleteMutate, isPending: isDeletePending } = useDeleteTask()
    const pushToast = useToastStore((s) => s.push)
    
    const { page, completed, assigneeId, activeProjectId, setActiveProjectId, setPage, setCompleted, search, setSearch, setAssigneeId, setEditingTaskId, viewMode, setViewMode, density, setDensity, selectedIds, toggleSelectedId, clearSelected } = useTasksUiStore()

    const debouncedSearch = useDebounce(search, 300) // делаю поиск с задержкой в 300 мс через дебаунс

    useEffect(() => {
        const urlPage = Number(searchParams.get('page') ?? '1')
        const nextPage = Number.isFinite(urlPage) && urlPage >= 1 ? urlPage : 1
        if (nextPage !== page) {
            setPage(nextPage)
        }
    }, [page, searchParams, setPage])

    useEffect(() => {
        const current = searchParams.get('page')
        const next = String(page)
        if (current === next) return
        setSearchParams((prev) => {
            const updated = new URLSearchParams(prev)
            updated.set('page', next)
            return updated
        })
    }, [page, searchParams, setSearchParams])

    useEffect(() => {
        const urlQuery = searchParams.get('q') ?? ''
        if (urlQuery === search) return
        setSearch(urlQuery)
        setPage(1)
        clearSelected()
    }, [clearSelected, search, searchParams, setPage, setSearch])

    useEffect(() => {
        const current = searchParams.get('q') ?? ''
        if (current === search) return

        setSearchParams((prev) => {
            const updated = new URLSearchParams(prev)
            if (search.trim()) {
                updated.set('q', search)
            } else {
                updated.delete('q')
            }
            return updated
        })
    }, [search, searchParams, setSearchParams])

    useEffect(() => {
        const raw = searchParams.get('completed')
        const nextCompleted =
            raw === 'true' ? true : raw === 'false' ? false : null
        if (nextCompleted === completed) return
        setCompleted(nextCompleted)
        setPage(1)
        clearSelected()
    }, [clearSelected, completed, searchParams, setCompleted, setPage])

    useEffect(() => {
        const raw = searchParams.get('assigneeId')
        const nextAssigneeId = raw ? Number(raw) : null
        const normalized = Number.isFinite(nextAssigneeId) ? nextAssigneeId : null
        if (normalized === assigneeId) return
        setAssigneeId(normalized)
        setPage(1)
        clearSelected()
    }, [assigneeId, clearSelected, searchParams, setAssigneeId, setPage])

    useEffect(() => {
        const raw = searchParams.get('projectId')
        const nextProjectId = raw ? Number(raw) : null
        const normalized = Number.isFinite(nextProjectId) ? nextProjectId : null
        if (normalized === activeProjectId) return
        setActiveProjectId(normalized)
        setPage(1)
        clearSelected()
    }, [activeProjectId, clearSelected, searchParams, setActiveProjectId, setPage])

    useEffect(() => {
        const current = searchParams.get('completed')
        const next =
            completed === null ? '' : (completed ? 'true' : 'false')
        const currentNormalized = current ?? ''
        if (currentNormalized === next) return

        setSearchParams((prev) => {
            const updated = new URLSearchParams(prev)
            if (completed === null) updated.delete('completed')
            else updated.set('completed', completed ? 'true' : 'false')
            return updated
        })
    }, [completed, searchParams, setSearchParams])

    useEffect(() => {
        const current = searchParams.get('assigneeId') ?? ''
        const next = assigneeId === null ? '' : String(assigneeId)
        if (current === next) return

        setSearchParams((prev) => {
            const updated = new URLSearchParams(prev)
            if (assigneeId === null) updated.delete('assigneeId')
            else updated.set('assigneeId', String(assigneeId))
            return updated
        })
    }, [assigneeId, searchParams, setSearchParams])

    useEffect(() => {
        const current = searchParams.get('projectId') ?? ''
        const next = activeProjectId === null ? '' : String(activeProjectId)
        if (current === next) return

        setSearchParams((prev) => {
            const updated = new URLSearchParams(prev)
            if (activeProjectId === null) updated.delete('projectId')
            else updated.set('projectId', String(activeProjectId))
            return updated
        })
    }, [activeProjectId, searchParams, setSearchParams])
    
    const { data, isLoading, error, isFetching, refetch } = useTasks({ page, limit: 5, completed, activeProjectId, assigneeId, search: debouncedSearch })
    const { data: usersData, isLoading: isUsersLoading } = useUsers()

    usePrefetchNextTasksPage({
        page,
        limit: 5,
        completed,
        activeProjectId,
        assigneeId,
        search: debouncedSearch,
    })

    const nextPageHandler = () => { // Сделал обработчики, чтобы в минус не улететь
        setPage(page + 1)
    }
    const previousPageHandler = () => {
        if (page===1) return 
        setPage(page - 1)
    }

    const filteredTasks = data?.todos?.filter((task) => { // делаю фильтр сам через UI т.к. сервак не может
        if (completed !== null && task.completed !== completed) return false
        if (assigneeId !== null && task.userId !== assigneeId) return false
        return true
    })

    const searchedTasks = filteredTasks?.filter(task => // фильтрую фильтрованные таски по значение из инпута поиска, которое храню в зустанде
        task.todo.toLowerCase().includes(debouncedSearch.toLowerCase())
    )


    if (isLoading) {
        return (
            <div style={{ display: 'grid', gap: 10, marginTop: 16 }}>
                <div style={{ height: 18, width: 220, backgroundColor: '#eaeaea', borderRadius: 6 }} />
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} style={{ height: 46, backgroundColor: '#eaeaea', borderRadius: 8 }} />
                ))}
            </div>
        )
    }
    if (error) {
        return (
            <div style={{ marginTop: 16 }}>
                <div>Ошибка: {error.message}</div>
                <button type='button' onClick={() => refetch()}>Повторить</button>
            </div>
        )
    }
    return (
        <>
        {isFetching && <div>Обновление...</div>}
        <div>
            Фильтры:
            <div style={{ marginTop: 12 }}>
                <span style={{ marginRight: 8 }}>Проект:</span>
                <select
                    value={activeProjectId ?? ''}
                    onChange={(e) => {
                        const value = e.target.value
                        setActiveProjectId(value ? Number(value) : null)
                        setPage(1)
                        clearSelected()
                    }}
                    disabled={isUsersLoading}
                >
                    <option value=''>Все проекты</option>
                    {usersData?.users.map((user) => (
                        <option key={user.id} value={user.id}>
                            {user.firstName} {user.lastName}
                        </option>
                    ))}
                </select>
            </div>
            <div style={{ marginTop: 12 }}>
                <span style={{ marginRight: 8 }}>Вид:</span>
                <select value={viewMode} onChange={(e) => setViewMode(e.target.value as typeof viewMode)}>
                    <option value='list'>Список</option>
                    <option value='kanban'>Канбан</option>
                    <option value='table'>Таблица</option>
                </select>
                <span style={{ marginLeft: 16, marginRight: 8 }}>Плотность:</span>
                <select value={density} onChange={(e) => setDensity(e.target.value as typeof density)}>
                    <option value='comfortable'>Обычная</option>
                    <option value='compact'>Компактная</option>
                </select>
            </div>
            <button style={{ margin: '20px'}} // Если нажать на фильтр, то мы по идее должны и страницу тоже сбросить
                onClick={() => {
                    setCompleted(null) 
                    setPage(1)
                }}>Все</button>
            <button style={{ margin: '20px'}} 
            onClick={() => {
                setCompleted(true)
                    setPage(1)
            }
                }>Выполненные</button>
            <button style={{ margin: '20px'}} 
            onClick={() => {
                setCompleted(false)
                    setPage(1)
            }
                }>Не выполненные</button>
            <select value={assigneeId ?? ''} onChange={(e) => {
                const value = e.target.value
                setAssigneeId(value ? Number(value) : null)
                setPage(1)
            }} disabled={isUsersLoading}>
                {/* выбор по исполнителю */}
                <option value=''>Все исполнители</option> 
                {usersData?.users.map((user) => (
                    <option key={user.id} value={user.id}>
                        {user.firstName} {user.lastName}
                    </option>
                ))}
            </select>
            <input placeholder='Поиск по названию' value={search} onChange={(e) => setSearch(e.target.value)}/>
        </div>
        <div style={{ marginTop: 12 }}>
            <button
                type='button'
                disabled={selectedIds.length === 0 || isDeletePending}
                onClick={() => {
                    const ids = [...selectedIds]
                    for (const id of ids) {
                        deleteMutate({
                            id,
                            page,
                            filter: completed,
                            activeProjectId,
                            assigneeId,
                            search: debouncedSearch,
                        }, {
                            onError: (err) => {
                                pushToast({
                                    title: 'Ошибка массового удаления',
                                    description: err.message,
                                    actionLabel: 'Повторить',
                                    onAction: () => deleteMutate({
                                        id,
                                        page,
                                        filter: completed,
                                        activeProjectId,
                                        assigneeId,
                                        search: debouncedSearch,
                                    }),
                                })
                            },
                        })
                    }
                    clearSelected()
                }}
            >
                Удалить выбранные ({selectedIds.length})
            </button>
            <button type='button' style={{ marginLeft: 12 }} disabled={selectedIds.length === 0} onClick={() => clearSelected()}>
                Сбросить выбор
            </button>
        </div>
            {!searchedTasks || searchedTasks.length === 0 ? (
                <div style={{ marginTop: 16 }}>
                    <div>Список пуст.</div>
                    <div style={{ opacity: 0.8 }}>Попробуй поменять фильтры или создать задачу.</div>
                </div>
            ) : null}

            <ul style={{ marginTop: 12 }}>
                {searchedTasks?.map((item) => {
                    const assignee = usersData?.users.find((user) => user.id === item.userId)
                    const itemPadding = density === 'compact' ? 6 : 12
                    const isSelected = selectedIds.includes(item.id)
                    return (
                        <li key={item.id} style={{ padding: itemPadding, borderBottom: '1px solid #eee' }}>
                            <input
                                type='checkbox'
                                checked={isSelected}
                                onChange={() => toggleSelectedId(item.id)}
                                disabled={isDeletePending || isUpdatePending}
                                style={{ marginRight: 10 }}
                            />
                            {/* засунул каждую задачу в кнопку, чтобы по нажатию открылось окно редактирования */}
                            <button type='button' onClick={() => setEditingTaskId(item.id)}> 
                                {item.todo}
                            </button>
                            <br />
                            {assignee ? `${assignee.firstName} ${assignee.lastName}` : 'Без исполнителя'}
                            <br />
                            <button onClick={() => mutate({ 
                                id: item.id,
                                payload: { completed: !item.completed },
                                page,
                                filter: completed,
                                activeProjectId,
                                assigneeId,
                                search: debouncedSearch,
                            }, {
                                onError: (err) => {
                                    pushToast({
                                        title: 'Ошибка обновления задачи',
                                        description: err.message,
                                        actionLabel: 'Повторить',
                                        onAction: () => mutate({
                                            id: item.id,
                                            payload: { completed: !item.completed },
                                            page,
                                            filter: completed,
                                            activeProjectId,
                                            assigneeId,
                                            search: debouncedSearch,
                                        }),
                                    })
                                },
                            })} disabled={isUpdatePending}>
                                {`completed: ${item.completed ? 'Yes' : 'Not'}`}
                            </button>
                            <button
                                style={{ marginLeft: 12 }}
                                onClick={() => deleteMutate(
                                    {
                                        id: item.id,
                                        page,
                                        filter: completed,
                                        activeProjectId,
                                        assigneeId,
                                        search: debouncedSearch,
                                    },
                                    {
                                        onError: (err) => {
                                            pushToast({
                                                title: 'Ошибка удаления задачи',
                                                description: err.message,
                                                actionLabel: 'Повторить',
                                                onAction: () => deleteMutate({
                                                    id: item.id,
                                                    page,
                                                    filter: completed,
                                                    activeProjectId,
                                                    assigneeId,
                                                    search: debouncedSearch,
                                                }),
                                            })
                                        },
                                    }
                                )}
                                disabled={isDeletePending}
                            >
                                Удалить
                            </button>
                        </li>
                    )
                })}
            </ul>
            <div>
                <button style={{ margin: '20px'}} onClick={previousPageHandler} disabled={isFetching}>Предыдущие</button>
                <button style={{ margin: '20px'}} onClick={nextPageHandler} disabled={isFetching}>Следующие</button>
            </div>
            <TaskDetail />
        </>
    )
}