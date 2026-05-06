import axios from 'axios'

export type GetParamsTasks = {
    page: number,
    limit: number,
    completed?: boolean | null,
    activeProjectId?: number | null,
    assigneeId?: number | null,
    search?: string,
}

export type Todo = {
    id: number,
    todo: string,
    completed: boolean,
    userId?: number,
}

export type GetTasksResponse = {
    todos: Todo[]
    total: number
    skip: number
    limit: number
}

export const getTasks = async (params: GetParamsTasks) => {
    const { page, limit, completed, activeProjectId, assigneeId, search } = params
    const skip = (limit * page) - limit

    const trimmedSearch = search?.trim() ?? ''
    const url = trimmedSearch
        ? 'https://dummyjson.com/todos/search'
        : (activeProjectId ? `https://dummyjson.com/todos/user/${activeProjectId}` : 'https://dummyjson.com/todos')

    const response = await axios.get<GetTasksResponse>(url, {
        params: trimmedSearch
            ? { q: trimmedSearch, limit, skip, completed }
            : { limit, skip, completed, userId: activeProjectId ? undefined : assigneeId },
    })

    console.log('Get data: ', response.data)
    return response.data
}