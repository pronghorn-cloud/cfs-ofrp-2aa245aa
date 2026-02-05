import axios from 'axios'

const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

let authToken = null

export const setAuthToken = (token) => {
  authToken = token
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete apiClient.defaults.headers.common['Authorization']
  }
}

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

const api = {
  setAuthToken,
  
  // Generic methods
  get: (url, config) => apiClient.get(url, config),
  post: (url, data, config) => apiClient.post(url, data, config),
  put: (url, data, config) => apiClient.put(url, data, config),
  delete: (url, config) => apiClient.delete(url, config),
  
  // Auth
  login: (credentials) => apiClient.post('/auth/login', credentials),
  register: (userData) => apiClient.post('/auth/register', userData),
  getCurrentUser: () => apiClient.get('/auth/me'),
  updateProfile: (data) => apiClient.put('/auth/profile', data),
  changePassword: (data) => apiClient.put('/auth/change-password', data),
  
  // Shelters
  getShelters: () => apiClient.get('/shelters'),
  getMyShelter: () => apiClient.get('/shelters/my-shelter'),
  getShelter: (id) => apiClient.get(`/shelters/${id}`),
  createShelter: (data) => apiClient.post('/shelters', data),
  updateShelter: (id, data) => apiClient.put(`/shelters/${id}`, data),
  deleteShelter: (id) => apiClient.delete(`/shelters/${id}`),
  
  // Funding Requests
  getMyRequests: () => apiClient.get('/funding-requests/my-requests'),
  getAllRequests: (params) => apiClient.get('/funding-requests', { params }),
  getRequest: (id) => apiClient.get(`/funding-requests/${id}`),
  createRequest: (data) => apiClient.post('/funding-requests', data),
  updateRequest: (id, data) => apiClient.put(`/funding-requests/${id}`, data),
  submitRequest: (id) => apiClient.post(`/funding-requests/${id}/submit`),
  deleteRequest: (id) => apiClient.delete(`/funding-requests/${id}`),
  
  // Documents
  uploadDocuments: (requestId, files) => {
    const formData = new FormData()
    files.forEach(file => formData.append('documents', file))
    return apiClient.post(`/funding-requests/${requestId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  getDocuments: (requestId) => apiClient.get(`/funding-requests/${requestId}/documents`),
  deleteDocument: (documentId) => apiClient.delete(`/funding-requests/documents/${documentId}`),
  
  // Admin
  getDashboardStats: () => apiClient.get('/admin/dashboard'),
  reviewRequest: (id, data) => apiClient.put(`/admin/funding-requests/${id}/review`, data),
  verifyShelter: (id) => apiClient.put(`/admin/shelters/${id}/verify`),
  getUsers: () => apiClient.get('/admin/users'),
  updateUserRole: (id, role) => apiClient.put(`/admin/users/${id}/role`, { role }),
  toggleUserStatus: (id) => apiClient.put(`/admin/users/${id}/status`)
}

export default api
