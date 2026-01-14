import { createContext, useState, useContext, useEffect } from 'react'
import api from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true)

  const checkSession = async () => {
    try {
      const response = await api.get('/auth/session')
      if (response.data.success && response.data.isAuthenticated) {
        setIsAuthenticated(true)
        setRole(response.data.role)
      } else {
        setIsAuthenticated(false)
        setRole(null)
      }
    } catch (error) {
      console.error('Session check failed:', error)
      setIsAuthenticated(false)
      setRole(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkSession()
  }, [])

  const login = (userRole) => {
    setIsAuthenticated(true)
    setRole(userRole)
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setIsAuthenticated(false)
      setRole(null)
    }
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, role, loading, login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
