import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getTasks } from '../api/getTasks'
import { taskKeys } from '../api/queryKeys'

export const usePrefetchNextTasksPage = (params: {
    page: number
    limit: number
    completed: boolean | null
    activeProjectId: number | null
    assigneeId: number | null
    search: string
}) => {
    const queryClient = useQueryClient()

    useEffect(() => {
        queryClient.prefetchQuery({
            queryKey: taskKeys.list(
                params.page + 1,
                params.limit,
                params.completed,
                params.activeProjectId,
                params.assigneeId,
                params.search,
            ),
            queryFn: () =>
                getTasks({
                    page: params.page + 1,
                    limit: params.limit,
                    completed: params.completed,
                    activeProjectId: params.activeProjectId,
                    assigneeId: params.assigneeId,
                    search: params.search,
                }),
        })
    }, [
        params.activeProjectId,
        params.assigneeId,
        params.completed,
        params.limit,
        params.page,
        params.search,
        queryClient,
    ])
}

