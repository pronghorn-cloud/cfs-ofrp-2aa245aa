<template>
  <div class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <h1>Create Account</h1>
        <p>Register for the Funding Portal</p>
      </div>
      
      <form @submit.prevent="handleRegister" class="auth-form">
        <div v-if="error" class="alert alert-error">
          {{ error }}
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">First Name</label>
            <input 
              v-model="formData.firstName" 
              type="text" 
              class="form-input" 
              required
              placeholder="First name"
            />
          </div>
          
          <div class="form-group">
            <label class="form-label">Last Name</label>
            <input 
              v-model="formData.lastName" 
              type="text" 
              class="form-input" 
              required
              placeholder="Last name"
            />
          </div>
        </div>
        
        <div class="form-group">
          <label class="form-label">Email Address</label>
          <input 
            v-model="formData.email" 
            type="email" 
            class="form-input" 
            required
            placeholder="Enter your email"
          />
        </div>
        
        <div class="form-group">
          <label class="form-label">Password</label>
          <input 
            v-model="formData.password" 
            type="password" 
            class="form-input" 
            required
            minlength="6"
            placeholder="At least 6 characters"
          />
        </div>
        
        <div class="form-group">
          <label class="form-label">Confirm Password</label>
          <input 
            v-model="formData.confirmPassword" 
            type="password" 
            class="form-input" 
            required
            placeholder="Confirm your password"
          />
        </div>
        
        <button type="submit" class="btn btn-primary btn-full" :disabled="loading">
          {{ loading ? 'Creating account...' : 'Create Account' }}
        </button>
      </form>
      
      <div class="auth-footer">
        <p>Already have an account? <router-link to="/login">Sign in here</router-link></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const formData = ref({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const loading = ref(false)
const error = ref('')

const handleRegister = async () => {
  error.value = ''
  
  if (formData.value.password !== formData.value.confirmPassword) {
    error.value = 'Passwords do not match'
    return
  }
  
  if (formData.value.password.length < 6) {
    error.value = 'Password must be at least 6 characters'
    return
  }
  
  loading.value = true
  
  const result = await authStore.register({
    firstName: formData.value.firstName,
    lastName: formData.value.lastName,
    email: formData.value.email,
    password: formData.value.password
  })
  
  if (!result.success) {
    error.value = result.error
  }
  
  loading.value = false
}
</script>

<style scoped>
.auth-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.auth-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 500px;
  padding: 3rem;
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.auth-header h1 {
  font-size: 2rem;
  color: #1a202c;
  margin-bottom: 0.5rem;
}

.auth-header p {
  color: #718096;
  font-size: 0.9rem;
}

.auth-form {
  margin-bottom: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.btn-full {
  width: 100%;
  margin-top: 0.5rem;
}

.auth-footer {
  text-align: center;
  padding-top: 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.auth-footer p {
  color: #718096;
}

.auth-footer a {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 500;
}

.auth-footer a:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>