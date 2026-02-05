<template>
  <div class="admin-requests">
    <h1 class="page-title">All Funding Requests</h1>
    
    <div class="card mb-3">
      <div class="flex gap-2">
        <select v-model="filters.status" @change="fetchRequests" class="form-select">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="revision_requested">Revision Requested</option>
        </select>
        
        <select v-model="filters.type" @change="fetchRequests" class="form-select">
          <option value="">All Types</option>
          <option value="initial">Initial Funding</option>
          <option value="additional">Additional Funding</option>
        </select>
      </div>
    </div>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading...</p>
    </div>
    
    <div v-else class="card">
      <div v-if="message" :class="'alert alert-' + messageType">
        {{ message }}
      </div>
      
      <table v-if="requests.length > 0" class="table">
        <thead>
          <tr>
            <th>Project</th>
            <th>Organization</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Submitted</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="request in requests" :key="request.id">
            <td>
              <div class="font-semibold">{{ request.project_title }}</div>
            </td>
            <td>{{ request.organization_name }}</td>
            <td><span class="badge">{{ formatType(request.request_type) }}</span></td>
            <td>${{ formatNumber(request.funding_amount) }}</td>
            <td><span :class="'badge badge-' + request.status">{{ formatStatus(request.status) }}</span></td>
            <td>{{ request.submitted_at ? formatDate(request.submitted_at) : 'Not submitted' }}</td>
            <td>
              <button @click="openReviewModal(request)" class="btn btn-sm btn-primary">
                Review
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-else class="text-center text-gray-600">
        No funding requests found
      </div>
    </div>
    
    <!-- Review Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <h2 class="modal-title">Review Funding Request</h2>
        
        <div class="mb-3">
          <strong>Project:</strong> {{ selectedRequest?.project_title }}
        </div>
        
        <form @submit.prevent="submitReview">
          <div class="form-group">
            <label class="form-label">Status *</label>
            <select v-model="reviewData.status" class="form-select" required>
              <option value="under_review">Under Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="revision_requested">Revision Requested</option>
            </select>
          </div>
          
          <div class="form-group">
            <label class="form-label">Notes</label>
            <textarea v-model="reviewData.reviewerNotes" class="form-textarea" rows="4"></textarea>
          </div>
          
          <div class="flex gap-2">
            <button type="submit" class="btn btn-primary" :disabled="reviewing">
              {{ reviewing ? 'Submitting...' : 'Submit Review' }}
            </button>
            <button type="button" @click="closeModal" class="btn btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api'

const loading = ref(true)
const reviewing = ref(false)
const requests = ref([])
const message = ref('')
const messageType = ref('success')
const showModal = ref(false)
const selectedRequest = ref(null)

const filters = ref({
  status: '',
  type: ''
})

const reviewData = ref({
  status: 'under_review',
  reviewerNotes: ''
})

const fetchRequests = async () => {
  loading.value = true
  try {
    const params = {}
    if (filters.value.status) params.status = filters.value.status
    if (filters.value.type) params.requestType = filters.value.type
    
    const response = await api.getAllRequests(params)
    requests.value = response.requests
  } catch (error) {
    console.error('Failed to fetch requests:', error)
  } finally {
    loading.value = false
  }
}

const openReviewModal = (request) => {
  selectedRequest.value = request
  reviewData.value = {
    status: request.status === 'draft' ? 'under_review' : request.status,
    reviewerNotes: request.reviewer_notes || ''
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  selectedRequest.value = null
}

const submitReview = async () => {
  reviewing.value = true
  
  try {
    await api.reviewRequest(selectedRequest.value.id, reviewData.value)
    message.value = 'Review submitted successfully!'
    messageType.value = 'success'
    closeModal()
    await fetchRequests()
  } catch (error) {
    message.value = 'Failed to submit review'
    messageType.value = 'error'
  } finally {
    reviewing.value = false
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
  margin-bottom: 1.5rem;
  color: #1a202c;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-title {
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
  color: #1a202c;
}
</style>