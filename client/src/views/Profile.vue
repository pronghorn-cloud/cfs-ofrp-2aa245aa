<template>
  <div class="profile-page">
    <h1 class="page-title">My Profile</h1>
    
    <div v-if="message" :class="'alert alert-' + messageType">
      {{ message }}
    </div>
    
    <div class="card">
      <h2 class="card-header">Personal Information</h2>
      
      <form @submit.prevent="handleUpdateProfile">
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label">First Name</label>
            <input v-model="profileData.firstName" type="text" class="form-input" required />
          </div>
          
          <div class="form-group">
            <label class="form-label">Last Name</label>
            <input v-model="profileData.lastName" type="text" class="form-input" required />
          </div>
        </div>
        
        <div class="form-group">
          <label class="form-label">Email</label>
          <input v-model="authStore.user?.email" type="email" class="form-input" disabled />
          <small class="text-gray-600">Email cannot be changed</small>
        </div>
        
        <div class="form-group">
          <label class="form-label">Role</label>
          <input :value="formatRole(authStore.user?.role)" type="text" class="form-input" disabled />
        </div>
        
        <button type="submit" class="btn btn-primary" :disabled="updatingProfile">
          {{ updatingProfile ? 'Updating...' : 'Update Profile' }}
        </button>
      </form>
    </div>
    
    <div class="card">
      <h2 class="card-header">Change Password</h2>
      
      <form @submit.prevent="handleChangePassword">
        <div class="form-group">
          <label class="form-label">Current Password</label>
          <input v-model="passwordData.currentPassword" type="password" class="form-input" required />
        </div>
        
        <div class="form-group">
          <label class="form-label">New Password</label>
          <input v-model="passwordData.newPassword" type="password" class="form-input" required minlength="6" />
        </div>
        
        <div class="form-group">
          <label class="form-label">Confirm New Password</label>
          <input v-model="passwordData.confirmPassword" type="password" class="form-input" required />
        </div>
        
        <button type="submit" class="btn btn-primary" :disabled="updatingPassword">
          {{ updatingPassword ? 'Changing...' : 'Change Password' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import api from '@/services/api'

const authStore = useAuthStore()

const message = ref('')
const messageType = ref('success')
const updatingProfile = ref(false)
const updatingPassword = ref(false)

const profileData = ref({
  firstName: '',
  lastName: ''
})

const passwordData = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const handleUpdateProfile = async () => {
  updatingProfile.value = true
  message.value = ''
  
  try {
    const result = await authStore.updateProfile(profileData.value)
    if (result.success) {
      message.value = result.message
      messageType.value = 'success'
    } else {
      message.value = result.error
      messageType.value = 'error'
    }
  } catch (error) {
    message.value = 'Failed to update profile'
    messageType.value = 'error'
  } finally {
    updatingProfile.value = false
  }
}

const handleChangePassword = async () => {
  message.value = ''
  
  if (passwordData.value.newPassword !== passwordData.value.confirmPassword) {
    message.value = 'New passwords do not match'
    messageType.value = 'error'
    return
  }
  
  if (passwordData.value.newPassword.length < 6) {
    message.value = 'Password must be at least 6 characters'
    messageType.value = 'error'
    return
  }
  
  updatingPassword.value = true
  
  try {
    await api.changePassword({
      currentPassword: passwordData.value.currentPassword,
      newPassword: passwordData.value.newPassword
    })
    
    message.value = 'Password changed successfully'
    messageType.value = 'success'
    
    // Reset form
    passwordData.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  } catch (error) {
    message.value = error.response?.data?.error?.message || 'Failed to change password'
    messageType.value = 'error'
  } finally {
    updatingPassword.value = false
  }
}

const formatRole = (role) => {
  if (!role) return ''
  return role.charAt(0).toUpperCase() + role.slice(1)
}

onMounted(() => {
  if (authStore.user) {
    profileData.value = {
      firstName: authStore.user.firstName || '',
      lastName: authStore.user.lastName || ''
    }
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