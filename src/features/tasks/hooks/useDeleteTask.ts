import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteTask } from '../api/deleteTask'
import { type GetTasksResponse } from '../api/getTasks'
import { taskKeys } from '../api/queryKeys'

type DeleteTaskParams = {
    id: number
    page: number
    filter: boolean | null
    activeProjectId?: number | null
    assigneeId?: number | null
    search?: string
}

type ContextType = {
    previousData: GetTasksResponse | undefined
    key: readonly unknown[]
}

export const useDeleteTask = () => {
    const queryClient = useQueryClient()

    return useMutation<unknown, Error, DeleteTaskParams, ContextType>({
        mutationFn: ({ id }) => deleteTask(id),

        onMutate: async ({ id, page, filter, activeProjectId, assigneeId, search }) => {
            const key = taskKeys.list(page, 5, filter, activeProjectId ?? null, assigneeId ?? null, search ?? '')

            await queryClient.cancelQueries({ queryKey: key })

            const previousData = queryClient.getQueryData<GetTasksResponse>(key)

            queryClient.setQueryData<GetTasksResponse>(key, (oldData) => {
                if (!oldData) return oldData

                return {
                    ...oldData,
                    todos: oldData.todos.filter(task => task.id !== id)
                }
            })
            return { previousData, key }
        },
        onError: (_error, _variables, context) => { // в случае ошибки
            if (!context) return
            queryClient.setQueryData(context.key, context.previousData)
        },
        onSettled: (_data, _error, variables) => { // в любом случае
            if (variables) {
                queryClient.invalidateQueries({
                    queryKey: taskKeys.list(
                        variables.page,
                        5,
                        variables.filter,
                        variables.activeProjectId ?? null,
                        variables.assigneeId ?? null,
                        variables.search ?? '',
                    ),
                })
            } else {
                queryClient.invalidateQueries({ queryKey: taskKeys.all })
            }
            console.log('Попытка удалить таску ТОЛЬКО из UI')
        },
    })
}