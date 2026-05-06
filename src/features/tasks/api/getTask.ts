import axios from 'axios'

export type TodoDetail = {
    id: number
    todo: string
    completed: boolean
    userId?: number
}

export const getTask = async (id: number) => {
    const response = await axios.get<TodoDetail>(`https://dummyjson.com/todos/${id}`)
    return response.data
}
