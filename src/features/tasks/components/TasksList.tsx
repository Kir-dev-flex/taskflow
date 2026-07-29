import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useUsers } from '../../users/hooks/useUsers'
import { useToastStore } from '../../../shared/store/toastStore'
import { useTasksUiStore } from '../../../store/tasksUiStore'
import type { Todo } from '../api/getTasks'
import { useDebounce } from '../hooks/useDebounce'
import { useDeleteTask } from '../hooks/useDeleteTask'
import { usePrefetchNextTasksPage } from '../hooks/usePrefetchNextTasksPage'
import { useTasks } from '../hooks/useTasks'
import { useUpdateTask } from '../hooks/useUpdateTask'
import { TaskDetail } from './TaskDetail'

const PAGE_SIZE = 5

const initials = (firstName?: string, lastName?: string) =>
    `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}` || '—'

const ListIcon = () => (
    <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01' /></svg>
)

const BoardIcon = () => (
    <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 4h6v16H4V4zm10 0h6v9h-6V4z' /></svg>
)

const TableIcon = () => (
    <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M4 5h16v14H4V5zm0 5h16M10 5v14' /></svg>
)

const EditIcon = () => (
    <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M12 20h9M16.5 3.5a2.12 2.12 0 013 3L8 18l-4 1 1-4L16.5 3.5z' /></svg>
)

const DeleteIcon = () => (
    <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M3 6h18M8 6V4h8v2m2 0l-1 14H7L6 6m4 4v6m4-6v6' /></svg>
)

export const TasksList = () => {
    const [searchParams, setSearchParams] = useSearchParams()
    const {
        page,
        completed,
        assigneeId,
        activeProjectId,
        setActiveProjectId,
        setPage,
        setCompleted,
        search,
        setSearch,
        setAssigneeId,
        setEditingTaskId,
        viewMode,
        setViewMode,
        density,
        setDensity,
        selectedIds,
        toggleSelectedId,
        clearSelected,
    } = useTasksUiStore()

    const debouncedSearch = useDebounce(search, 300)
    const pushToast = useToastStore((state) => state.push)
    const { mutate: updateTask, isPending: isUpdatePending } = useUpdateTask()
    const { mutate: deleteTask, isPending: isDeletePending } = useDeleteTask()
    const { data: usersData, isLoading: isUsersLoading } = useUsers()

    useEffect(() => {
        const urlPage = Number(searchParams.get('page') ?? '1')
        const nextPage = Number.isFinite(urlPage) && urlPage >= 1 ? urlPage : 1
        if (nextPage !== page) setPage(nextPage)
    }, [page, searchParams, setPage])

    useEffect(() => {
        const current = searchParams.get('page')
        if (current === String(page)) return
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous)
            next.set('page', String(page))
            return next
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
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous)
            if (search.trim()) next.set('q', search)
            else next.delete('q')
            return next
        })
    }, [search, searchParams, setSearchParams])

    useEffect(() => {
        const raw = searchParams.get('completed')
        const nextCompleted = raw === 'true' ? true : raw === 'false' ? false : null
        if (nextCompleted !== completed) {
            setCompleted(nextCompleted)
            setPage(1)
            clearSelected()
        }
    }, [clearSelected, completed, searchParams, setCompleted, setPage])

    useEffect(() => {
        const raw = searchParams.get('assigneeId')
        const parsed = raw ? Number(raw) : null
        const nextAssigneeId = Number.isFinite(parsed) ? parsed : null
        if (nextAssigneeId !== assigneeId) {
            setAssigneeId(nextAssigneeId)
            setPage(1)
            clearSelected()
        }
    }, [assigneeId, clearSelected, searchParams, setAssigneeId, setPage])

    useEffect(() => {
        const raw = searchParams.get('projectId')
        const parsed = raw ? Number(raw) : null
        const nextProjectId = Number.isFinite(parsed) ? parsed : null
        if (nextProjectId !== activeProjectId) {
            setActiveProjectId(nextProjectId)
            setPage(1)
            clearSelected()
        }
    }, [activeProjectId, clearSelected, searchParams, setActiveProjectId, setPage])

    useEffect(() => {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous)
            const nextCompleted = completed === null ? null : String(completed)
            const nextAssignee = assigneeId === null ? null : String(assigneeId)
            const nextProject = activeProjectId === null ? null : String(activeProjectId)

            if (nextCompleted) next.set('completed', nextCompleted)
            else next.delete('completed')
            if (nextAssignee) next.set('assigneeId', nextAssignee)
            else next.delete('assigneeId')
            if (nextProject) next.set('projectId', nextProject)
            else next.delete('projectId')

            return next.toString() === previous.toString() ? previous : next
        })
    }, [activeProjectId, assigneeId, completed, setSearchParams])

    const { data, isLoading, error, isFetching, refetch } = useTasks({
        page,
        limit: PAGE_SIZE,
        completed,
        activeProjectId,
        assigneeId,
        search: debouncedSearch,
    })

    usePrefetchNextTasksPage({
        page,
        limit: PAGE_SIZE,
        completed,
        activeProjectId,
        assigneeId,
        search: debouncedSearch,
    })

    const filteredTasks = data?.todos.filter((task) => {
        if (completed !== null && task.completed !== completed) return false
        if (assigneeId !== null && task.userId !== assigneeId) return false
        return task.todo.toLowerCase().includes(debouncedSearch.toLowerCase())
    }) ?? []

    const completeOnPage = filteredTasks.filter((task) => task.completed).length
    const pendingOnPage = filteredTasks.length - completeOnPage
    const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE))

    const resetFilters = () => {
        setCompleted(null)
        setAssigneeId(null)
        setActiveProjectId(null)
        setSearch('')
        setPage(1)
        clearSelected()
    }

    const handleStatusChange = (task: Todo) => {
        updateTask({
            id: task.id,
            payload: { completed: !task.completed },
            page,
            filter: completed,
            activeProjectId,
            assigneeId,
            search: debouncedSearch,
        }, {
            onError: (mutationError) => {
                pushToast({
                    title: 'Couldn’t update the task',
                    description: mutationError.message,
                    actionLabel: 'Try again',
                    onAction: () => handleStatusChange(task),
                })
            },
        })
    }

    const handleDelete = (id: number, isBulk = false) => {
        deleteTask({
            id,
            page,
            filter: completed,
            activeProjectId,
            assigneeId,
            search: debouncedSearch,
        }, {
            onError: (mutationError) => {
                pushToast({
                    title: isBulk ? 'Couldn’t delete selected tasks' : 'Couldn’t delete the task',
                    description: mutationError.message,
                    actionLabel: 'Try again',
                    onAction: () => handleDelete(id, isBulk),
                })
            },
        })
    }

    const renderTaskRow = (task: Todo) => {
        const assignee = usersData?.users.find((user) => user.id === task.userId)
        const isSelected = selectedIds.includes(task.id)

        return (
            <li className={`task-row${density === 'compact' ? ' task-row--compact' : ''}`} key={task.id}>
                <label className='task-checkbox' aria-label={`Select task ${task.id}`}>
                    <input
                        type='checkbox'
                        checked={isSelected}
                        onChange={() => toggleSelectedId(task.id)}
                        disabled={isDeletePending || isUpdatePending}
                    />
                </label>

                <button className='task-main-button' type='button' onClick={() => setEditingTaskId(task.id)}>
                    <span className={`task-priority${task.id % 3 === 0 ? ' task-priority--low' : ''}`} />
                    <span className='task-copy'>
                        <span className='task-title'>{task.todo}</span>
                        <span className='task-meta'>Task #{task.id} · {task.completed ? 'Completed' : 'In progress'}</span>
                    </span>
                </button>

                <div className='task-assignee'>
                    <span className='avatar'>{initials(assignee?.firstName, assignee?.lastName)}</span>
                    <span>{assignee ? `${assignee.firstName} ${assignee.lastName}` : 'Unassigned'}</span>
                </div>

                <button
                    className={`status-button${task.completed ? ' is-complete' : ''}`}
                    type='button'
                    onClick={() => handleStatusChange(task)}
                    disabled={isUpdatePending}
                >
                    {task.completed ? 'Completed' : 'In progress'}
                </button>

                <div className='task-actions'>
                    <button className='row-action' type='button' onClick={() => setEditingTaskId(task.id)} aria-label={`Edit ${task.todo}`}>
                        <EditIcon />
                    </button>
                    <button className='row-action row-action--danger' type='button' onClick={() => handleDelete(task.id)} disabled={isDeletePending} aria-label={`Delete ${task.todo}`}>
                        <DeleteIcon />
                    </button>
                </div>
            </li>
        )
    }

    const renderKanban = () => {
        const columns = [
            { title: 'In progress', tasks: filteredTasks.filter((task) => !task.completed) },
            { title: 'Completed', tasks: filteredTasks.filter((task) => task.completed) },
        ]

        return (
            <div className='kanban-board'>
                {columns.map((column) => (
                    <section className='kanban-column' key={column.title}>
                        <h3 className='kanban-heading'>{column.title}<span>{column.tasks.length}</span></h3>
                        {column.tasks.map((task) => {
                            const assignee = usersData?.users.find((user) => user.id === task.userId)
                            return (
                                <article className='kanban-card' key={task.id}>
                                    <button type='button' onClick={() => setEditingTaskId(task.id)}>{task.todo}</button>
                                    <footer>
                                        <span>Task #{task.id}</span>
                                        <span className='avatar'>{initials(assignee?.firstName, assignee?.lastName)}</span>
                                    </footer>
                                </article>
                            )
                        })}
                    </section>
                ))}
            </div>
        )
    }

    return (
        <>
            <div className='stats-grid' id='overview'>
                <article className='stat-card'>
                    <span className='stat-icon'>
                        <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M9 11l2 2 4-4M7 4h10a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2z' /></svg>
                    </span>
                    <span className='stat-content'><strong>{data?.total ?? '—'}</strong><span>Total tasks</span></span>
                </article>
                <article className='stat-card'>
                    <span className='stat-icon stat-icon--orange'>
                        <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z' /></svg>
                    </span>
                    <span className='stat-content'><strong>{pendingOnPage}</strong><span>Active on page</span></span>
                </article>
                <article className='stat-card'>
                    <span className='stat-icon stat-icon--green'>
                        <svg viewBox='0 0 24 24' aria-hidden='true'><path d='M20 6L9 17l-5-5' /></svg>
                    </span>
                    <span className='stat-content'><strong>{completeOnPage}</strong><span>Done on page</span></span>
                </article>
            </div>

            <section className='task-panel'>
                <header className='panel-toolbar'>
                    <div className='panel-toolbar-row'>
                        <div className='panel-title'>
                            <h2>My tasks</h2>
                            <span>{data?.total ?? 0} tasks</span>
                        </div>
                        <div className='view-controls' aria-label='Task view'>
                            <button className={`view-button${viewMode === 'list' ? ' is-active' : ''}`} type='button' onClick={() => setViewMode('list')} aria-label='List view'><ListIcon /></button>
                            <button className={`view-button${viewMode === 'kanban' ? ' is-active' : ''}`} type='button' onClick={() => setViewMode('kanban')} aria-label='Board view'><BoardIcon /></button>
                            <button className={`view-button${viewMode === 'table' ? ' is-active' : ''}`} type='button' onClick={() => setViewMode('table')} aria-label='Table view'><TableIcon /></button>
                            <select className='filter-select' value={density} onChange={(event) => setDensity(event.target.value as typeof density)} aria-label='Row density'>
                                <option value='comfortable'>Comfortable</option>
                                <option value='compact'>Compact</option>
                            </select>
                        </div>
                    </div>

                    <div className='filters-row'>
                        <label className='search-field'>
                            <svg viewBox='0 0 24 24' aria-hidden='true'><circle cx='11' cy='11' r='7' /><path d='M20 20l-4-4' /></svg>
                            <input
                                type='search'
                                placeholder='Search tasks...'
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value)
                                    setPage(1)
                                }}
                            />
                        </label>
                        <select
                            className='filter-select'
                            value={activeProjectId ?? ''}
                            onChange={(event) => {
                                setActiveProjectId(event.target.value ? Number(event.target.value) : null)
                                setPage(1)
                                clearSelected()
                            }}
                            disabled={isUsersLoading}
                            aria-label='Project'
                        >
                            <option value=''>All projects</option>
                            {usersData?.users.slice(0, 12).map((user) => (
                                <option key={user.id} value={user.id}>{user.firstName}’s workspace</option>
                            ))}
                        </select>
                        <select
                            className='filter-select'
                            value={assigneeId ?? ''}
                            onChange={(event) => {
                                setAssigneeId(event.target.value ? Number(event.target.value) : null)
                                setPage(1)
                                clearSelected()
                            }}
                            disabled={isUsersLoading}
                            aria-label='Assignee'
                        >
                            <option value=''>All assignees</option>
                            {usersData?.users.map((user) => (
                                <option key={user.id} value={user.id}>{user.firstName} {user.lastName}</option>
                            ))}
                        </select>
                    </div>

                    <div className='status-tabs' aria-label='Status filter'>
                        {([
                            { value: null, label: 'All tasks' },
                            { value: false, label: 'In progress' },
                            { value: true, label: 'Completed' },
                        ] as const).map((filter) => (
                            <button
                                className={`status-tab${completed === filter.value ? ' is-active' : ''}`}
                                type='button'
                                key={filter.label}
                                onClick={() => {
                                    setCompleted(filter.value)
                                    setPage(1)
                                    clearSelected()
                                }}
                            >
                                {filter.label}
                            </button>
                        ))}
                        {(completed !== null || assigneeId !== null || activeProjectId !== null || search) && (
                            <button className='status-tab' type='button' onClick={resetFilters}>Clear filters</button>
                        )}
                    </div>
                </header>

                {selectedIds.length > 0 && (
                    <div className='bulk-actions'>
                        <span>{selectedIds.length} selected</span>
                        <button className='ghost-button' type='button' onClick={clearSelected}>Clear</button>
                        <button
                            className='danger-button'
                            type='button'
                            disabled={isDeletePending}
                            onClick={() => {
                                selectedIds.forEach((id) => handleDelete(id, true))
                                clearSelected()
                            }}
                        >
                            Delete selected
                        </button>
                    </div>
                )}

                {isFetching && !isLoading && <div className='updating-bar' aria-label='Refreshing tasks' />}

                {isLoading ? (
                    <div className='skeleton' aria-label='Loading tasks'>
                        {Array.from({ length: PAGE_SIZE }).map((_, index) => <div className='skeleton-line' key={index} />)}
                    </div>
                ) : error ? (
                    <div className='error-state'>
                        <div className='error-state-content'>
                            <span className='empty-icon'>!</span>
                            <h3>Tasks couldn’t be loaded</h3>
                            <p>{error.message}. Check your connection and try again.</p>
                            <button className='primary-button' type='button' onClick={() => refetch()}>Try again</button>
                        </div>
                    </div>
                ) : filteredTasks.length === 0 ? (
                    <div className='empty-state'>
                        <div className='empty-state-content'>
                            <span className='empty-icon'>✓</span>
                            <h3>No tasks found</h3>
                            <p>Try another search or clear the active filters to see more tasks.</p>
                            <button className='secondary-button' type='button' onClick={resetFilters}>Clear filters</button>
                        </div>
                    </div>
                ) : viewMode === 'kanban' ? (
                    renderKanban()
                ) : (
                    <>
                        {viewMode === 'table' && (
                            <div className='table-head'>
                                <span />
                                <span>Task</span>
                                <span>Assignee</span>
                                <span>Status</span>
                                <span>Actions</span>
                            </div>
                        )}
                        <ul className='task-list'>{filteredTasks.map(renderTaskRow)}</ul>
                    </>
                )}

                <footer className='pagination'>
                    <span className='pagination-summary'>
                        Page {page} of {totalPages} · {data?.total ?? 0} tasks total
                    </span>
                    <div className='pagination-buttons'>
                        <button className='page-button' type='button' onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1 || isFetching} aria-label='Previous page'>‹</button>
                        {page > 1 && <button className='page-button' type='button' onClick={() => setPage(page - 1)}>{page - 1}</button>}
                        <button className='page-button is-current' type='button' aria-current='page'>{page}</button>
                        {page < totalPages && <button className='page-button' type='button' onClick={() => setPage(page + 1)}>{page + 1}</button>}
                        <button className='page-button' type='button' onClick={() => setPage(page + 1)} disabled={page >= totalPages || isFetching} aria-label='Next page'>›</button>
                    </div>
                </footer>
            </section>

            <TaskDetail />
        </>
    )
}
