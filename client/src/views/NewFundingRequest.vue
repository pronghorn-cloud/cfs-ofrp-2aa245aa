<template>
  <div class="new-request-page">
    <h1 class="page-title">New Funding Request</h1>
    
    <div v-if="!shelter" class="alert alert-warning">
      Please <router-link to="/shelter">register your shelter</router-link> before creating a funding request.
    </div>
    
    <div v-else>
      <div v-if="message" :class="'alert alert-' + messageType">
        {{ message }}
      </div>
      
      <form @submit.prevent="handleSubmit">
        <div class="card">
          <h2 class="card-header">Basic Information</h2>
          
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Request Type *</label>
              <select v-model="formData.requestType" class="form-select" required>
                <option value="">Select type</option>
                <option value="initial">Initial Funding</option>
                <option value="additional">Additional Funding</option>
              </select>
            </div>
            
            <div class="form-group">
              <label class="form-label">Funding Amount ($) *</label>
              <input v-model="formData.fundingAmount" type="number" class="form-input" required min="0" step="0.01" />
            </div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Project Title *</label>
            <input v-model="formData.projectTitle" type="text" class="form-input" required />
          </div>
          
          <div class="form-group">
            <label class="form-label">Project Description *</label>
            <textarea v-model="formData.projectDescription" class="form-textarea" rows="4" required></textarea>
          </div>
          
          <div class="form-group">
            <label class="form-label">Project Objectives *</label>
            <textarea v-model="formData.projectObjectives" class="form-textarea" rows="4" required></textarea>
          </div>
        </div>
        
        <div class="card">
          <h2 class="card-header">Target Population & Impact</h2>
          
          <div class="form-group">
            <label class="form-label">Target Population *</label>
            <textarea v-model="formData.targetPopulation" class="form-textarea" rows="3" required></textarea>
          </div>
          
          <div class="form-group">
            <label class="form-label">Number of Beneficiaries</label>
            <input v-model="formData.numberBeneficiaries" type="number" class="form-input" min="0" />
          </div>
          
          <div class="form-group">
            <label class="form-label">Expected Outcomes *</label>
            <textarea v-model="formData.expectedOutcomes" class="form-textarea" rows="4" required></textarea>
          </div>
        </div>
        
        <div class="card">
          <h2 class="card-header">Timeline</h2>
          
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Start Date *</label>
              <input v-model="formData.timelineStart" type="date" class="form-input" required />
            </div>
            
            <div class="form-group">
              <label class="form-label">End Date *</label>
              <input v-model="formData.timelineEnd" type="date" class="form-input" required />
            </div>
          </div>
        </div>
        
        <div class="card">
          <h2 class="card-header">Budget</h2>
          
          <div class="form-group">
            <label class="form-label">Budget Breakdown (JSON format) *</label>
            <textarea v-model="budgetText" class="form-textarea" rows="6" required placeholder='{\n  "personnel": 50000,\n  "equipment": 10000,\n  "operations": 15000\n}'></textarea>
            <small class="text-gray-600">Enter as JSON object with categories and amounts</small>
          </div>
          
          <div class="form-group">
            <label class="form-label">Other Funding Sources (JSON format)</label>
            <textarea v-model="otherFundingText" class="form-textarea" rows="4" placeholder='{\n  "Government Grant": 25000,\n  "Private Donations": 10000\n}'></textarea>
          </div>
        </div>
        
        <div class="card">
          <h2 class="card-header">Additional Information</h2>
          
          <div class="form-group">
            <label class="form-label">Sustainability Plan</label>
            <textarea v-model="formData.sustainabilityPlan" class="form-textarea" rows="4"></textarea>
          </div>
        </div>
        
        <div class="flex gap-2">
          <button type="submit" class="btn btn-primary" :disabled="submitting">
            {{ submitting ? 'Creating...' : 'Create Request (Save as Draft)' }}
          </button>
          <router-link to="/funding-requests" class="btn btn-secondary">Cancel</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api'
import { useRouter } from 'vue-router'

const router = useRouter()
const shelter = ref(null)
const submitting = ref(false)
const message = ref('')
const messageType = ref('success')

const formData = ref({
  requestType: '',
  fundingAmount: '',
  projectTitle: '',
  projectDescription: '',
  projectObjectives: '',
  targetPopulation: '',
  numberBeneficiaries: '',
  timelineStart: '',
  timelineEnd: '',
  expectedOutcomes: '',
  sustainabilityPlan: ''
})

const budgetText = ref('')
const otherFundingText = ref('')

const handleSubmit = async () => {
  submitting.value = true
  message.value = ''
  
  try {
    // Parse JSON fields
    let budgetBreakdown
    let otherFundingSources = null
    
    try {
      budgetBreakdown = JSON.parse(budgetText.value)
    } catch (e) {
      throw new Error('Invalid budget breakdown JSON format')
    }
    
    if (otherFundingText.value.trim()) {
      try {
        otherFundingSources = JSON.parse(otherFundingText.value)
      } catch (e) {
        throw new Error('Invalid other funding sources JSON format')
      }
    }
    
    const data = {
      shelterId: shelter.value.id,
      ...formData.value,
      budgetBreakdown,
      otherFundingSources
    }
    
    const response = await api.createRequest(data)
    router.push('/funding-requests/' + response.request.id)
  } catch (error) {
    message.value = error.message || error.response?.data?.error?.message || 'Failed to create request'
    messageType.value = 'error'
    window.scrollTo(0, 0)
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    const response = await api.getMyShelter()
    shelter.value = response.shelter
  } catch (error) {
    shelter.value = null
  }
})
</script>

<style scoped>
.page-title {
  font-size: 2rem;
  margin-bottom: 1.5rem;
  color: #1a202c;
}
</style>