import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { fetchMe, googleLoginUser, loginUser, registerUser } from '../services/api.js'
import { signInWithGoogle, signOutGoogle } from '../services/firebase.js'
import { TOKEN_KEY, USER_KEY } from '../utils/constants.js'

const AuthContext = createContext(null)

const loadUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) || null
  } catch {
    return null
  }
}

// Backend sends `id` on login and `_id` on profile routes; keep both.
const normalise = (user) => (user ? { ...user, id: user.id || user._id } : null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [user, setUser] = useState(loadUser)

  const saveSession = useCallback((data) => {
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(normalise(data.user)))
    setToken(data.token)
    setUser(normalise(data.user))
    return data.user
  }, [])

  const updateUser = useCallback((next) => {
    const merged = normalise({ ...loadUser(), ...next })
    localStorage.setItem(USER_KEY, JSON.stringify(merged))
    setUser(merged)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken('')
    setUser(null)
    signOutGoogle().catch(() => {})
  }, [])

  // Refresh the saved user (role may change); drop the session if the token is bad.
  useEffect(() => {
    if (!token) return
    fetchMe()
      .then((data) => updateUser(data))
      .catch((err) => {
        if (err?.response?.status === 401) logout()
      })
  }, [token, updateUser, logout])

  const value = useMemo(
    () => ({
      user,
      token,
      isAdmin: user?.role === 'admin',
      login: (body) => loginUser(body).then(saveSession),
      register: (body) => registerUser(body).then(saveSession),
      googleLogin: () => signInWithGoogle().then(googleLoginUser).then(saveSession),
      logout,
      updateUser,
    }),
    [user, token, saveSession, logout, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
