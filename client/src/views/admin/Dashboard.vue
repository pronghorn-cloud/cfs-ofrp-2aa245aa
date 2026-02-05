<template>
  <div class="admin-dashboard">
    <h1 class="page-title">Admin Dashboard</h1>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading...</p>
    </div>
    
    <div v-else>
      <!-- Statistics Cards -->
      <div class="grid grid-3">
        <div class="stat-card">
          <div class="stat-icon" style="background: #dbeafe; color: #1e40af;">🏠</div>
          <div class="stat-content">
            <div class="stat-label">Total Shelters</div>
            <div class="stat-value">{{ stats.totalShelters }}</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon" style="background: #fef3c7; color: #92400e;">📋</div>
          <div class="stat-content">
            <div class="stat-label">Total Requests</div>
            <div class="stat-value">{{ stats.totalRequests }}</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon" style="background: #d1fae5; color: #065f46;">💰</div>
          <div class="stat-content">
            <div class="stat-label">Total Funding</div>
            <div class="stat-value">${{ formatNumber(stats.totalFundingRequested) }}</div>
          </div>
        </div>
      </div>
      
      <!-- Requests by Status -->
      <div class="card">
        <h2 class="card-header">Requests by Status</h2>
        <div class="grid grid-3">
          <div v-for="(count, status) in stats.requestsByStatus" :key="status" class="status-item">
            <span :class="'badge badge-' + status" style="font-size: 1rem;">{{ formatStatus(status) }}</span>
            <span class="status-count">{{ count }}</span>
          </div>
        </div>
      </div>
      
      <!-- Recent Requests -->
      <div class="card">
        <h2 class="card-header">Recent Funding Requests</h2>
        
        <table v-if="stats.recentRequests?.length > 0" class="table">
          <thead>
            <tr>
              <th>Project Title</th>
              <th>Organization</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="request in stats.recentRequests" :key="request.id">
              <td>{{ request.project_title }}</td>
              <td>{{ request.organization_name }}</td>
              <td>${{ formatNumber(request.funding_amount) }}</td>
              <td><span :class="'badge badge-' + request.status">{{ formatStatus(request.status) }}</span></td>
              <td>{{ formatDate(request.created_at) }}</td>
              <td>
                <router-link :to="'/funding-requests/' + request.id" class="btn btn-sm btn-outline">
                  Review
                </router-link>
              </td>
            </tr>
          </tbody>
        </table>
        
        <div v-else class="text-center text-gray-600">
          No recent requests
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api'

const loading = ref(true)
const stats = ref({
  totalShelters: 0,
  totalRequests: 0,
  requestsByStatus: {},
  totalFundingRequested: 0,
  totalFundingApproved: 0,
  recentRequests: []
})

const fetchStats = async () => {
  try {
    const response = await api.getDashboardStats()
    stats.value = response.stats
  } catch (error) {
    console.error('Failed to fetch stats:', error)
  } finally {
    loading.value = false
  }
}

const formatNumber = (num) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num || 0)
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
  fetchStats()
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

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 6px;
}

.status-count {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a202c;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}
</style>