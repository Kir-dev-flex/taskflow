import { useQuery } from '@tanstack/react-query'
import { type GetParamsTasks, getTasks } from '../api/getTasks'
import { taskKeys } from '../api/queryKeys'

export const useTasks = (params: GetParamsTasks) => useQuery({
    queryKey: taskKeys.list(
        params.page,
        params.limit,
        params.completed ?? null,
        params.activeProjectId ?? null,
        params.assigneeId ?? null,
        params.search ?? '',
    ),
    queryFn: () => getTasks(params),
    refetchInterval: 15000,
})