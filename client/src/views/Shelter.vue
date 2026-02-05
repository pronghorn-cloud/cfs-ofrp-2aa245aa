<template>
  <div class="shelter-page">
    <h1 class="page-title">My Shelter</h1>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading...</p>
    </div>
    
    <div v-else>
      <div v-if="message" :class="'alert alert-' + messageType">
        {{ message }}
      </div>
      
      <div class="card">
        <h2 class="card-header">{{ shelter ? 'Shelter Information' : 'Register Your Shelter' }}</h2>
        
        <form @submit.prevent="handleSubmit">
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Organization Name *</label>
              <input v-model="formData.organizationName" type="text" class="form-input" required />
            </div>
            
            <div class="form-group">
              <label class="form-label">Organization Type *</label>
              <select v-model="formData.organizationType" class="form-select" required>
                <option value="">Select type</option>
                <option value="existing">Existing Shelter</option>
                <option value="new">New Organization</option>
              </select>
            </div>
          </div>
          
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Legal Name</label>
              <input v-model="formData.legalName" type="text" class="form-input" />
            </div>
            
            <div class="form-group">
              <label class="form-label">Registration Number</label>
              <input v-model="formData.registrationNumber" type="text" class="form-input" />
            </div>
          </div>
          
          <h3 class="mt-4 mb-2">Address</h3>
          <div class="form-group">
            <label class="form-label">Street Address *</label>
            <input v-model="formData.addressStreet" type="text" class="form-input" required />
          </div>
          
          <div class="grid grid-3">
            <div class="form-group">
              <label class="form-label">City *</label>
              <input v-model="formData.addressCity" type="text" class="form-input" required />
            </div>
            
            <div class="form-group">
              <label class="form-label">Province *</label>
              <input v-model="formData.addressProvince" type="text" class="form-input" required />
            </div>
            
            <div class="form-group">
              <label class="form-label">Postal Code *</label>
              <input v-model="formData.addressPostalCode" type="text" class="form-input" required />
            </div>
          </div>
          
          <h3 class="mt-4 mb-2">Contact Information</h3>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Phone *</label>
              <input v-model="formData.phone" type="tel" class="form-input" required />
            </div>
            
            <div class="form-group">
              <label class="form-label">Email *</label>
              <input v-model="formData.email" type="email" class="form-input" required />
            </div>
          </div>
          
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Website</label>
              <input v-model="formData.website" type="url" class="form-input" />
            </div>
            
            <div class="form-group">
              <label class="form-label">Executive Director</label>
              <input v-model="formData.executiveDirector" type="text" class="form-input" />
            </div>
          </div>
          
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Contact Person *</label>
              <input v-model="formData.contactPerson" type="text" class="form-input" required />
            </div>
            
            <div class="form-group">
              <label class="form-label">Contact Phone *</label>
              <input v-model="formData.contactPhone" type="tel" class="form-input" required />
            </div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Contact Email *</label>
            <input v-model="formData.contactEmail" type="email" class="form-input" required />
          </div>
          
          <h3 class="mt-4 mb-2">Additional Information</h3>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Year Established</label>
              <input v-model="formData.yearEstablished" type="number" class="form-input" min="1900" :max="new Date().getFullYear()" />
            </div>
            
            <div class="form-group">
              <label class="form-label">Capacity</label>
              <input v-model="formData.capacity" type="number" class="form-input" min="0" />
            </div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Services Offered (one per line)</label>
            <textarea v-model="servicesText" class="form-textarea" rows="4" placeholder="e.g.\nEmergency Housing\nCounseling\nLegal Support"></textarea>
          </div>
          
          <div class="flex gap-2 mt-4">
            <button type="submit" class="btn btn-primary" :disabled="submitting">
              {{ submitting ? 'Saving...' : (shelter ? 'Update Shelter' : 'Register Shelter') }}
            </button>
            <router-link to="/" class="btn btn-secondary">Cancel</router-link>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(true)
const submitting = ref(false)
const shelter = ref(null)
const message = ref('')
const messageType = ref('success')

const formData = ref({
  organizationName: '',
  legalName: '',
  registrationNumber: '',
  organizationType: '',
  addressStreet: '',
  addressCity: '',
  addressProvince: '',
  addressPostalCode: '',
  phone: '',
  email: '',
  website: '',
  executiveDirector: '',
  contactPerson: '',
  contactPhone: '',
  contactEmail: '',
  yearEstablished: '',
  capacity: ''
})

const servicesText = ref('')

const fetchShelter = async () => {
  try {
    const response = await api.getMyShelter()
    shelter.value = response.shelter
    
    // Populate form
    Object.keys(formData.value).forEach(key => {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
      if (response.shelter[snakeKey] !== undefined) {
        formData.value[key] = response.shelter[snakeKey] || ''
      }
    })
    
    if (response.shelter.services_offered) {
      servicesText.value = response.shelter.services_offered.join('\n')
    }
  } catch (error) {
    // No shelter registered yet
    shelter.value = null
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  submitting.value = true
  message.value = ''
  
  try {
    const data = {
      ...formData.value,
      servicesOffered: servicesText.value.split('\n').filter(s => s.trim())
    }
    
    if (shelter.value) {
      await api.updateShelter(shelter.value.id, data)
      message.value = 'Shelter updated successfully!'
    } else {
      await api.createShelter(data)
      message.value = 'Shelter registered successfully!'
    }
    
    messageType.value = 'success'
    await fetchShelter()
  } catch (error) {
    message.value = error.response?.data?.error?.message || 'Failed to save shelter'
    messageType.value = 'error'
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchShelter()
})
</script>

<style scoped>
.page-title {
  font-size: 2rem;
  margin-bottom: 1.5rem;
  color: #1a202c;
}
</style>