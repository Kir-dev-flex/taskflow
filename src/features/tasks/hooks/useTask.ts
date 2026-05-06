import { useQuery } from '@tanstack/react-query'
import { getTask, type TodoDetail } from '../api/getTask'
import { taskKeys } from '../api/queryKeys'

export const useTask = (id: number | null) => useQuery<TodoDetail, Error>({
    queryKey: id !== null ? taskKeys.detail(id) : ['tasks', 'detail', 'idle'] as const,
    queryFn: () => getTask(id ?? 0),
    enabled: id !== null,
    staleTime: 1000 * 60,
})
