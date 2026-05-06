import axios from 'axios'

type DeleteResponse = {
    id: number
    isDeleted: boolean
}

export const deleteTask = async (id: number) => {
    const response = await axios.delete<DeleteResponse>(`https://dummyjson.com/todos/${id}`)

    console.log('deleted')
    return response.data
}