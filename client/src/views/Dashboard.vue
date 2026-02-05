<template>
  <div class="dashboard">
    <h1 class="page-title">Dashboard</h1>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading...</p>
    </div>
    
    <div v-else>
      <!-- Welcome Card -->
      <div class="card">
        <h2>Welcome, {{ authStore.user?.firstName }}!</h2>
        <p class="text-gray-600">
          Manage your shelter information and funding requests from this portal.
        </p>
      </div>
      
      <!-- Quick Stats -->
      <div class="grid grid-3">
        <div class="stat-card">
          <div class="stat-icon" style="background: #dbeafe; color: #1e40af;">🏠</div>
          <div class="stat-content">
            <div class="stat-label">Shelter Status</div>
            <div class="stat-value">{{ shelter ? 'Registered' : 'Not Registered' }}</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon" style="background: #fef3c7; color: #92400e;">📋</div>
          <div class="stat-content">
            <div class="stat-label">Total Requests</div>
            <div class="stat-value">{{ requests.length }}</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon" style="background: #d1fae5; color: #065f46;">✓</div>
          <div class="stat-content">
            <div class="stat-label">Approved</div>
            <div class="stat-value">{{ approvedCount }}</div>
          </div>
        </div>
      </div>
      
      <!-- Action needed -->
      <div v-if="!shelter" class="alert alert-warning">
        <strong>Action Required:</strong> Please <router-link to="/shelter">register your shelter</router-link> before submitting funding requests.
      </div>
      
      <!-- Recent Requests -->
      <div class="card">
        <div class="flex justify-between items-center mb-3">
          <h2 class="card-header">Recent Funding Requests</h2>
          <router-link v-if="shelter" to="/funding-requests/new" class="btn btn-primary">
            + New Request
          </router-link>
        </div>
        
        <div v-if="requests.length === 0" class="text-center text-gray-600">
          <p>No funding requests yet.</p>
          <router-link v-if="shelter" to="/funding-requests/new" class="btn btn-primary mt-2">
            Create Your First Request
          </router-link>
        </div>
        
        <table v-else class="table">
          <thead>
            <tr>
              <th>Project Title</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="request in recentRequests" :key="request.id">
              <td>{{ request.project_title }}</td>
              <td>${{ formatNumber(request.funding_amount) }}</td>
              <td><span :class="'badge badge-' + request.status">{{ formatStatus(request.status) }}</span></td>
              <td>{{ formatDate(request.created_at) }}</td>
              <td>
                <router-link :to="'/funding-requests/' + request.id" class="btn btn-sm btn-outline">
                  View
                </router-link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const authStore = useAuthStore()
const loading = ref(true)
const shelter = ref(null)
const requests = ref([])

const approvedCount = computed(() => 
  requests.value.filter(r => r.status === 'approved').length
)

const recentRequests = computed(() => 
  requests.value.slice(0, 5)
)

const fetchData = async () => {
  try {
    // Get shelter
    try {
      const shelterResponse = await api.getMyShelter()
      shelter.value = shelterResponse.shelter
    } catch (err) {
      // Shelter might not exist yet
      shelter.value = null
    }
    
    // Get requests if shelter exists
    if (shelter.value) {
      const requestsResponse = await api.getMyRequests()
      requests.value = requestsResponse.requests
    }
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error)
  } finally {
    loading.value = false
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

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.page-title {
  font-size: 2rem;
  margin-bottom: 1.5rem;
  color: #1a202c;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.stat-content {
  flex: 1;
}

.stat-label {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a202c;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}
</style>