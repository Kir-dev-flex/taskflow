import axios from 'axios'

export type UpdateTaskPayload = {
    todo?: string
    completed?: boolean
}

export const updateTask = async (id: number, payload: UpdateTaskPayload) => {
    const response = await axios.patch(`https://dummyjson.com/todos/${id}`, payload)
    return response.data
}