import { createTask } from '../api/createTask'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type CreateTaskData } from '../api/createTask'
import { taskKeys } from '../api/queryKeys'

export const useCreateTask = () => {
    const queryClient = useQueryClient()

    return useMutation<unknown, Error, CreateTaskData>({
        mutationFn: (data) => createTask(data),

        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: taskKeys.lists })
        }

    })
}