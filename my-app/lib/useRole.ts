import { useAuth } from './auth'

export const useRole = () => {
    const { role } = useAuth()
    return {
        isAdmin: role === 'admin',
        isUser: role === 'employee',
        role,
    }
}