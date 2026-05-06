import { useQuery } from '@tanstack/react-query'
import { getUsers } from '../api/getUsers'
import { userKeys } from '../api/queryKeys'

export const useUsers = () => useQuery({
    queryKey: userKeys.all,
    queryFn: getUsers,
    staleTime: 1000 * 60 * 10,
})
