<template>
  <div class="admin-users">
    <h1 class="page-title">User Management</h1>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading...</p>
    </div>
    
    <div v-else class="card">
      <div v-if="message" :class="'alert alert-' + messageType">
        {{ message }}
      </div>
      
      <table v-if="users.length > 0" class="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Registered</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>{{ user.first_name }} {{ user.last_name }}</td>
            <td>{{ user.email }}</td>
            <td>
              <select 
                v-model="user.role" 
                @change="updateRole(user.id, user.role)"
                class="form-select"
                style="width: auto; padding: 0.5rem;"
              >
                <option value="user">User</option>
                <option value="reviewer">Reviewer</option>
                <option value="admin">Admin</option>
              </select>
            </td>
            <td>
              <span v-if="user.is_active" class="badge badge-approved">Active</span>
              <span v-else class="badge badge-rejected">Inactive</span>
            </td>
            <td>{{ formatDate(user.created_at) }}</td>
            <td>
              <button 
                @click="toggleStatus(user.id, user.is_active)" 
                :class="user.is_active ? 'btn btn-sm btn-danger' : 'btn btn-sm btn-success'"
              >
                {{ user.is_active ? 'Deactivate' : 'Activate' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-else class="text-center text-gray-600">
        No users found
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api'

const loading = ref(true)
const users = ref([])
const message = ref('')
const messageType = ref('success')

const fetchUsers = async () => {
  try {
    const response = await api.getUsers()
    users.value = response.users
  } catch (error) {
    console.error('Failed to fetch users:', error)
  } finally {
    loading.value = false
  }
}

const updateRole = async (userId, role) => {
  try {
    await api.updateUserRole(userId, role)
    message.value = 'User role updated successfully!'
    messageType.value = 'success'
    await fetchUsers()
  } catch (error) {
    message.value = error.response?.data?.error?.message || 'Failed to update role'
    messageType.value = 'error'
    await fetchUsers() // Refresh to revert UI change
  }
}

const toggleStatus = async (userId, currentStatus) => {
  const action = currentStatus ? 'deactivate' : 'activate'
  if (!confirm(`Are you sure you want to ${action} this user?`)) return
  
  try {
    await api.toggleUserStatus(userId)
    message.value = `User ${action}d successfully!`
    messageType.value = 'success'
    await fetchUsers()
  } catch (error) {
    message.value = error.response?.data?.error?.message || `Failed to ${action} user`
    messageType.value = 'error'
  }
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

onMounted(() => {
  fetchUsers()
})
</script>

<style scoped>
.page-title {
  font-size: 2rem;
  margin-bottom: 1.5rem;
  color: #1a202c;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}
</style>