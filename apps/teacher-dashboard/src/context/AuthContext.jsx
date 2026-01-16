import { createContext, useState, useContext, useEffect } from 'react'
import api from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true)

  const checkSession = async () => {
    try {
      // 1. Try Teacher Session
      try {
        const teacherRes = await api.get('/teacher/auth/session')
        if (teacherRes.data.success && teacherRes.data.isAuthenticated) {
          setIsAuthenticated(true)
          setRole(teacherRes.data.role)
          return
        }
      } catch (err) {
        // Continue to check Admin
      }

      // 2. Try Admin Session
      try {
        const adminRes = await api.get('/admin/auth/session')
        if (adminRes.data.success && adminRes.data.isAuthenticated) {
          setIsAuthenticated(true)
          // Admin session returns role inside admin object or use hardcoded 'ADMIN' if needed, but let's be safe
          setRole(adminRes.data.admin?.role || 'ADMIN')
          return
        }
      } catch (err) {
        // Continue
      }

      setIsAuthenticated(false)
      setRole(null)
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
      if (role === 'TEACHER' || role === 'Teacher') {
        await api.post('/teacher/auth/logout')
      } else if (role === 'ADMIN' || role === 'Admin') {
        await api.post('/admin/auth/logout')
      } else {
        await api.post('/auth/logout')
      }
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
