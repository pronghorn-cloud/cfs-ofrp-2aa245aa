<template>
  <div class="funding-requests-page">
    <div class="flex justify-between items-center mb-4">
      <h1 class="page-title">Funding Requests</h1>
      <router-link to="/funding-requests/new" class="btn btn-primary">
        + New Request
      </router-link>
    </div>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading...</p>
    </div>
    
    <div v-else class="card">
      <div v-if="requests.length === 0" class="text-center text-gray-600">
        <p>No funding requests yet.</p>
        <router-link to="/funding-requests/new" class="btn btn-primary mt-2">
          Create Your First Request
        </router-link>
      </div>
      
      <table v-else class="table">
        <thead>
          <tr>
            <th>Project Title</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Submitted</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="request in requests" :key="request.id">
            <td>{{ request.project_title }}</td>
            <td><span class="badge">{{ formatType(request.request_type) }}</span></td>
            <td>${{ formatNumber(request.funding_amount) }}</td>
            <td><span :class="'badge badge-' + request.status">{{ formatStatus(request.status) }}</span></td>
            <td>{{ request.submitted_at ? formatDate(request.submitted_at) : 'Not submitted' }}</td>
            <td>
              <div class="flex gap-2">
                <router-link :to="'/funding-requests/' + request.id" class="btn btn-sm btn-outline">
                  View
                </router-link>
                <button v-if="request.status === 'draft'" @click="deleteRequest(request.id)" class="btn btn-sm btn-danger">
                  Delete
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(true)
const requests = ref([])

const fetchRequests = async () => {
  try {
    const response = await api.getMyRequests()
    requests.value = response.requests
  } catch (error) {
    console.error('Failed to fetch requests:', error)
  } finally {
    loading.value = false
  }
}

const deleteRequest = async (id) => {
  if (!confirm('Are you sure you want to delete this request?')) return
  
  try {
    await api.deleteRequest(id)
    requests.value = requests.value.filter(r => r.id !== id)
  } catch (error) {
    alert('Failed to delete request')
  }
}

const formatNumber = (num) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num)
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatStatus = (status) => {
  return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const formatType = (type) => {
  return type.charAt(0).toUpperCase() + type.slice(1)
}

onMounted(() => {
  fetchRequests()
})
</script>

<style scoped>
.page-title {
  font-size: 2rem;
  color: #1a202c;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}
</style>