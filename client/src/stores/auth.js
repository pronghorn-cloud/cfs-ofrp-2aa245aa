import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'
import router from '@/router'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || null)
  
  const isAuthenticated = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'admin' || user.value?.role === 'reviewer')
  
  const setAuth = (userData, authToken) => {
    user.value = userData
    token.value = authToken
    localStorage.setItem('token', authToken)
    api.setAuthToken(authToken)
  }
  
  const clearAuth = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
    api.setAuthToken(null)
  }
  
  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password })
      setAuth(response.user, response.token)
      router.push('/')
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.error?.message || 'Login failed' }
    }
  }
  
  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData)
      setAuth(response.user, response.token)
      router.push('/')
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.error?.message || 'Registration failed' }
    }
  }
  
  const logout = () => {
    clearAuth()
    router.push('/login')
  }
  
  const checkAuth = async () => {
    if (!token.value) return
    
    try {
      api.setAuthToken(token.value)
      const response = await api.get('/auth/me')
      user.value = response.user
    } catch (error) {
      clearAuth()
      router.push('/login')
    }
  }
  
  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData)
      user.value = response.user
      return { success: true, message: 'Profile updated successfully' }
    } catch (error) {
      return { success: false, error: error.response?.data?.error?.message || 'Update failed' }
    }
  }
  
  return {
    user,
    token,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout,
    checkAuth,
    updateProfile
  }
})
