import axios from 'axios'

export type User = {
    id: number
    firstName: string
    lastName: string
    username: string
    email: string
    image: string
}

export type GetUsersResponse = {
    users: User[]
    total: number
    skip: number
    limit: number
}

export const getUsers = async () => { // получаю всех пользователей
    const response = await axios.get<GetUsersResponse>('https://dummyjson.com/users?limit=100')
    return response.data
}