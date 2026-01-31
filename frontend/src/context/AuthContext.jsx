import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const handleLogout = () => {
      setUser(null)
    }

    window.addEventListener('auth:logout', handleLogout)

    const token = localStorage.getItem('token')
    if (token) {
      api
        .get('/auth/me')
        .then((response) => {
          setUser(response.data)
        })
        .catch(() => {
          localStorage.removeItem('token')
          setUser(null)
        })
        .finally(() => {
          setLoading(false)
        })
    } else {
      setLoading(false)
    }

    return () => {
      window.removeEventListener('auth:logout', handleLogout)
    }
  }, [])

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', data.token)
      setUser(data.user)
      return data
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Błąd logowania')
    }
  }

  const register = async (email, password, first_name, last_name) => {
    try {
      const { data } = await api.post('/auth/register', {
        email,
        password,
        first_name,
        last_name,
      })
      localStorage.setItem('token', data.token)
      setUser(data.user)
      return data
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Błąd rejestracji')
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, register, logout, loading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth musi być używany wewnątrz AuthProvider')
  }
  return context
}
