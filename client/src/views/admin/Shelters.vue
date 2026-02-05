<template>
  <div class="admin-shelters">
    <h1 class="page-title">All Shelters</h1>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading...</p>
    </div>
    
    <div v-else class="card">
      <div v-if="message" :class="'alert alert-' + messageType">
        {{ message }}
      </div>
      
      <table v-if="shelters.length > 0" class="table">
        <thead>
          <tr>
            <th>Organization</th>
            <th>Type</th>
            <th>Contact</th>
            <th>Location</th>
            <th>Capacity</th>
            <th>Verified</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="shelter in shelters" :key="shelter.id">
            <td>
              <div>
                <div class="font-semibold">{{ shelter.organization_name }}</div>
                <div class="text-sm text-gray-600">{{ shelter.user_email }}</div>
              </div>
            </td>
            <td><span class="badge">{{ formatType(shelter.organization_type) }}</span></td>
            <td>
              <div class="text-sm">
                <div>{{ shelter.contact_person }}</div>
                <div class="text-gray-600">{{ shelter.contact_email }}</div>
              </div>
            </td>
            <td>{{ shelter.address_city }}, {{ shelter.address_province }}</td>
            <td>{{ shelter.capacity || 'N/A' }}</td>
            <td>
              <span v-if="shelter.is_verified" class="badge badge-approved">✓ Verified</span>
              <span v-else class="badge badge-pending">Pending</span>
            </td>
            <td>
              <button 
                v-if="!shelter.is_verified" 
                @click="verifyShelter(shelter.id)" 
                class="btn btn-sm btn-success"
              >
                Verify
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-else class="text-center text-gray-600">
        No shelters registered yet
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '@/services/api'

const loading = ref(true)
const shelters = ref([])
const message = ref('')
const messageType = ref('success')

const fetchShelters = async () => {
  try {
    const response = await api.getShelters()
    shelters.value = response.shelters
  } catch (error) {
    console.error('Failed to fetch shelters:', error)
  } finally {
    loading.value = false
  }
}

const verifyShelter = async (id) => {
  try {
    await api.verifyShelter(id)
    message.value = 'Shelter verified successfully!'
    messageType.value = 'success'
    await fetchShelters()
  } catch (error) {
    message.value = 'Failed to verify shelter'
    messageType.value = 'error'
  }
}

const formatType = (type) => {
  return type.charAt(0).toUpperCase() + type.slice(1)
}

onMounted(() => {
  fetchShelters()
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