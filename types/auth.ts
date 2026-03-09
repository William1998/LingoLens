export interface User {
    id: number
    username: string
    displayName: string
    role: 'admin' | 'user'
    isActive: boolean
    createdAt: string
}

export interface Session {
    userId: number
    username: string
    displayName: string
    role: 'admin' | 'user'
    exp: number
}

export interface LoginCredentials {
    username: string
    password: string
}

export interface CreateUserData {
    username: string
    password: string
    displayName: string
    role?: 'admin' | 'user'
}

export interface AuthState {
    user: Session | null
    isAuthenticated: boolean
    isLoading: boolean
}
