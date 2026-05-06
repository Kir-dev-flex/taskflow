import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateTask, type UpdateTaskPayload } from '../api/updateTask'
import { type GetTasksResponse } from '../api/getTasks'
import { type TodoDetail } from '../api/getTask'
import { taskKeys } from '../api/queryKeys'

type UpdateTaskParams = {
    id: number
    payload: UpdateTaskPayload
    page: number
    filter: boolean | null
    activeProjectId?: number | null
    assigneeId?: number | null
    search?: string
}

type ContextType = {
    previousListData: GetTasksResponse | undefined
    previousDetailData: TodoDetail | undefined
    listKey: readonly unknown[]
    detailKey: readonly unknown[]
}

export const useUpdateTask = () => {
    const queryClient = useQueryClient()

    return useMutation<
                        unknown,
                        Error,
                        UpdateTaskParams,
                        ContextType
                        >({ // тут меняю инфу к кеше по ключу
        mutationFn: ({ id, payload }) => updateTask(id, payload), // сама функция обновления изщ апи
        onMutate: async ({ id, payload, page, filter, activeProjectId, assigneeId, search }) => { // выполнится ДО запроса
            const listKey = taskKeys.list(page, 5, filter, activeProjectId ?? null, assigneeId ?? null, search ?? '')
            const detailKey = taskKeys.detail(id)

            await queryClient.cancelQueries({ queryKey: listKey })
            await queryClient.cancelQueries({ queryKey: detailKey })

            const previousListData = queryClient.getQueryData<GetTasksResponse>(listKey)
            const previousDetailData = queryClient.getQueryData<TodoDetail>(detailKey)

            queryClient.setQueryData<GetTasksResponse>(listKey, (oldData) => {
                if (!oldData) return oldData
                return {
                    ...oldData,
                    todos: oldData.todos.map((task) =>
                        task.id === id ? { ...task, ...payload } : task
                    )
                }
            })

            queryClient.setQueryData<TodoDetail>(detailKey, (oldData) => {
                if (!oldData) return oldData
                return {
                    ...oldData,
                    ...payload
                }
            })

            return { previousListData, previousDetailData, listKey, detailKey }
        },
        onError: (_error, _variables, context) => { // в случае ошибки
            if (!context) return
            queryClient.setQueryData(context.listKey, context.previousListData)
            queryClient.setQueryData(context.detailKey, context.previousDetailData)
        },
        onSettled: (_data, _error, _variables, context) => { // в любом случае
            if (context) {
                queryClient.invalidateQueries({ queryKey: context.listKey })
                queryClient.invalidateQueries({ queryKey: context.detailKey })
            } else {
                queryClient.invalidateQueries({ queryKey: taskKeys.all })
            }
        },
    })
}
