import axios from 'axios'

export type CreateTaskData = {
    todo: string
    completed: boolean
    userId: number
}

export const createTask = async (data: CreateTaskData) => {
    const response = await axios.post(`https://dummyjson.com/todos/`, data)

    console.log('created task: ', data)
    return response.data
}