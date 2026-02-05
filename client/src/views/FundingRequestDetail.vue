<template>
  <div class="request-detail-page">
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading...</p>
    </div>
    
    <div v-else-if="request">
      <div class="flex justify-between items-center mb-4">
        <h1 class="page-title">{{ request.project_title }}</h1>
        <router-link to="/funding-requests" class="btn btn-secondary">← Back</router-link>
      </div>
      
      <div v-if="message" :class="'alert alert-' + messageType">
        {{ message }}
      </div>
      
      <!-- Status Card -->
      <div class="card">
        <div class="flex justify-between items-center">
          <div>
            <span :class="'badge badge-' + request.status" style="font-size: 1rem; padding: 0.5rem 1rem;">
              {{ formatStatus(request.status) }}
            </span>
            <p class="text-gray-600 mt-2">Submitted: {{ request.submitted_at ? formatDate(request.submitted_at) : 'Not submitted' }}</p>
          </div>
          <div class="flex gap-2">
            <button v-if="canSubmit" @click="submitRequest" class="btn btn-success" :disabled="submitting">
              {{ submitting ? 'Submitting...' : 'Submit for Review' }}
            </button>
            <button v-if="request.status === 'draft'" @click="deleteRequest" class="btn btn-danger">
              Delete Request
            </button>
          </div>
        </div>
        
        <div v-if="request.reviewer_notes" class="alert alert-info mt-3">
          <strong>Reviewer Notes:</strong>
          <p>{{ request.reviewer_notes }}</p>
        </div>
      </div>
      
      <!-- Basic Information -->
      <div class="card">
        <h2 class="card-header">Basic Information</h2>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Request Type:</span>
            <span class="info-value">{{ formatType(request.request_type) }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Funding Amount:</span>
            <span class="info-value">${{ formatNumber(request.funding_amount) }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Organization:</span>
            <span class="info-value">{{ request.organization_name }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Beneficiaries:</span>
            <span class="info-value">{{ request.number_beneficiaries || 'Not specified' }}</span>
          </div>
        </div>
      </div>
      
      <!-- Project Details -->
      <div class="card">
        <h2 class="card-header">Project Details</h2>
        
        <div class="detail-section">
          <h3>Project Description</h3>
          <p>{{ request.project_description }}</p>
        </div>
        
        <div class="detail-section">
          <h3>Project Objectives</h3>
          <p>{{ request.project_objectives }}</p>
        </div>
        
        <div class="detail-section">
          <h3>Target Population</h3>
          <p>{{ request.target_population }}</p>
        </div>
        
        <div class="detail-section">
          <h3>Expected Outcomes</h3>
          <p>{{ request.expected_outcomes }}</p>
        </div>
        
        <div v-if="request.sustainability_plan" class="detail-section">
          <h3>Sustainability Plan</h3>
          <p>{{ request.sustainability_plan }}</p>
        </div>
      </div>
      
      <!-- Timeline -->
      <div class="card">
        <h2 class="card-header">Timeline</h2>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Start Date:</span>
            <span class="info-value">{{ formatDate(request.timeline_start) }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">End Date:</span>
            <span class="info-value">{{ formatDate(request.timeline_end) }}</span>
          </div>
        </div>
      </div>
      
      <!-- Budget -->
      <div class="card">
        <h2 class="card-header">Budget Breakdown</h2>
        <table class="table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(amount, category) in request.budget_breakdown" :key="category">
              <td>{{ category }}</td>
              <td>${{ formatNumber(amount) }}</td>
            </tr>
          </tbody>
        </table>
        
        <div v-if="request.other_funding_sources" class="mt-3">
          <h3>Other Funding Sources</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(amount, source) in request.other_funding_sources" :key="source">
                <td>{{ source }}</td>
                <td>${{ formatNumber(amount) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      
      <!-- Documents -->
      <div class="card">
        <h2 class="card-header">Supporting Documents</h2>
        
        <div v-if="canEdit" class="mb-3">
          <input 
            ref="fileInput" 
            type="file" 
            multiple 
            @change="handleFileSelect" 
            style="display: none;"
          />
          <button @click="$refs.fileInput.click()" class="btn btn-outline">
            + Upload Documents
          </button>
        </div>
        
        <div v-if="uploading" class="loading">
          <div class="spinner"></div>
          <p>Uploading...</p>
        </div>
        
        <div v-if="documents.length === 0" class="text-gray-600">
          No documents uploaded yet.
        </div>
        
        <table v-else class="table">
          <thead>
            <tr>
              <th>File Name</th>
              <th>Type</th>
              <th>Uploaded</th>
              <th v-if="canEdit">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="doc in documents" :key="doc.id">
              <td>{{ doc.file_name }}</td>
              <td>{{ doc.mime_type }}</td>
              <td>{{ formatDate(doc.uploaded_at) }}</td>
              <td v-if="canEdit">
                <button @click="deleteDocument(doc.id)" class="btn btn-sm btn-danger">
                  Delete
                </button>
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
import { useRoute, useRouter } from 'vue-router'
import api from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const submitting = ref(false)
const uploading = ref(false)
const request = ref(null)
const documents = ref([])
const message = ref('')
const messageType = ref('success')

const canEdit = computed(() => 
  request.value?.status === 'draft' || request.value?.status === 'revision_requested'
)

const canSubmit = computed(() => 
  request.value?.status === 'draft' || request.value?.status === 'revision_requested'
)

const fetchRequest = async () => {
  try {
    const response = await api.getRequest(route.params.id)
    request.value = response.request
  } catch (error) {
    console.error('Failed to fetch request:', error)
    router.push('/funding-requests')
  }
}

const fetchDocuments = async () => {
  try {
    const response = await api.getDocuments(route.params.id)
    documents.value = response.documents
  } catch (error) {
    console.error('Failed to fetch documents:', error)
  } finally {
    loading.value = false
  }
}

const handleFileSelect = async (event) => {
  const files = Array.from(event.target.files)
  if (files.length === 0) return
  
  uploading.value = true
  
  try {
    await api.uploadDocuments(route.params.id, files)
    await fetchDocuments()
    message.value = 'Documents uploaded successfully!'
    messageType.value = 'success'
    event.target.value = ''
  } catch (error) {
    message.value = error.response?.data?.error?.message || 'Failed to upload documents'
    messageType.value = 'error'
  } finally {
    uploading.value = false
  }
}

const deleteDocument = async (documentId) => {
  if (!confirm('Are you sure you want to delete this document?')) return
  
  try {
    await api.deleteDocument(documentId)
    documents.value = documents.value.filter(d => d.id !== documentId)
    message.value = 'Document deleted successfully!'
    messageType.value = 'success'
  } catch (error) {
    message.value = 'Failed to delete document'
    messageType.value = 'error'
  }
}

const submitRequest = async () => {
  if (!confirm('Are you sure you want to submit this request for review?')) return
  
  submitting.value = true
  
  try {
    await api.submitRequest(route.params.id)
    await fetchRequest()
    message.value = 'Request submitted successfully!'
    messageType.value = 'success'
  } catch (error) {
    message.value = error.response?.data?.error?.message || 'Failed to submit request'
    messageType.value = 'error'
  } finally {
    submitting.value = false
  }
}

const deleteRequest = async () => {
  if (!confirm('Are you sure you want to delete this request? This action cannot be undone.')) return
  
  try {
    await api.deleteRequest(route.params.id)
    router.push('/funding-requests')
  } catch (error) {
    message.value = 'Failed to delete request'
    messageType.value = 'error'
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

onMounted(async () => {
  await fetchRequest()
  await fetchDocuments()
})
</script>

<style scoped>
.page-title {
  font-size: 2rem;
  color: #1a202c;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-label {
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
}

.info-value {
  font-size: 1rem;
  color: #1a202c;
  font-weight: 600;
}

.detail-section {
  margin-bottom: 2rem;
}

.detail-section h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.detail-section p {
  color: #4b5563;
  line-height: 1.6;
  white-space: pre-wrap;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>