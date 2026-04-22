import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

// Simple hash function for demonstration (NOT for production)
const simpleHash = (str) => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return hash.toString()
}

// Pre-computed hash for the password "099000"
const VALID_USERNAME = "Moreno"
const VALID_PASSWORD_HASH = simpleHash("099000")

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in from localStorage
    const storedAuth = localStorage.getItem('habitTrackerAuth')
    if (storedAuth) {
      try {
        const { user: storedUser, timestamp } = JSON.parse(storedAuth)
        // Session expires after 24 hours
        const now = Date.now()
        if (now - timestamp < 24 * 60 * 60 * 1000) {
          setUser(storedUser)
          setIsAuthenticated(true)
        } else {
          localStorage.removeItem('habitTrackerAuth')
        }
      } catch (error) {
        console.error('Error parsing auth data:', error)
        localStorage.removeItem('habitTrackerAuth')
      }
    }
    setLoading(false)
  }, [])

  const login = (username, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (username === VALID_USERNAME && simpleHash(password) === VALID_PASSWORD_HASH) {
          const userData = {
            username,
            loginTime: new Date().toISOString()
          }
          setUser(userData)
          setIsAuthenticated(true)
          
          // Store in localStorage with timestamp
          localStorage.setItem('habitTrackerAuth', JSON.stringify({
            user: userData,
            timestamp: Date.now()
          }))
          
          resolve(userData)
        } else {
          reject(new Error('Credenciales inválidas'))
        }
      }, 500) // Simulate network delay
    })
  }

  const logout = () => {
    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('habitTrackerAuth')
  }

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
