<template>
  <nav class="sidebar">
    <div class="sidebar-header">
      <h2>Funding Portal</h2>
    </div>
    
    <div class="nav-links">
      <router-link to="/" class="nav-link" active-class="active">
        <span class="nav-icon">📊</span>
        <span>Dashboard</span>
      </router-link>
      
      <router-link to="/shelter" class="nav-link" active-class="active">
        <span class="nav-icon">🏠</span>
        <span>My Shelter</span>
      </router-link>
      
      <router-link to="/funding-requests" class="nav-link" active-class="active">
        <span class="nav-icon">💰</span>
        <span>Funding Requests</span>
      </router-link>
      
      <router-link to="/profile" class="nav-link" active-class="active">
        <span class="nav-icon">👤</span>
        <span>Profile</span>
      </router-link>
      
      <template v-if="authStore.isAdmin">
        <div class="nav-divider"></div>
        <div class="nav-section-title">Admin</div>
        
        <router-link to="/admin" class="nav-link" active-class="active">
          <span class="nav-icon">📈</span>
          <span>Admin Dashboard</span>
        </router-link>
        
        <router-link to="/admin/shelters" class="nav-link" active-class="active">
          <span class="nav-icon">🏘️</span>
          <span>All Shelters</span>
        </router-link>
        
        <router-link to="/admin/requests" class="nav-link" active-class="active">
          <span class="nav-icon">📋</span>
          <span>All Requests</span>
        </router-link>
        
        <router-link v-if="authStore.user?.role === 'admin'" to="/admin/users" class="nav-link" active-class="active">
          <span class="nav-icon">👥</span>
          <span>Users</span>
        </router-link>
      </template>
    </div>
    
    <div class="sidebar-footer">
      <div class="user-info">
        <div class="user-name">{{ authStore.user?.firstName }} {{ authStore.user?.lastName }}</div>
        <div class="user-email">{{ authStore.user?.email }}</div>
      </div>
      <button @click="handleLogout" class="btn btn-secondary btn-sm">
        Logout
      </button>
    </div>
  </nav>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const handleLogout = () => {
  if (confirm('Are you sure you want to logout?')) {
    authStore.logout()
  }
}
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: 260px;
  background: #1e293b;
  color: white;
  display: flex;
  flex-direction: column;
  z-index: 1000;
}

.sidebar-header {
  padding: 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.sidebar-header h2 {
  font-size: 1.25rem;
  margin: 0;
  color: white;
}

.nav-links {
  flex: 1;
  padding: 1rem 0;
  overflow-y: auto;
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 0.75rem 1.5rem;
  color: #cbd5e1;
  text-decoration: none;
  transition: all 0.2s;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.05);
  color: white;
}

.nav-link.active {
  background: rgba(59, 130, 246, 0.2);
  color: white;
  border-left: 3px solid #3b82f6;
}

.nav-icon {
  margin-right: 0.75rem;
  font-size: 1.25rem;
}

.nav-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 1rem 0;
}

.nav-section-title {
  padding: 0.5rem 1.5rem;
  font-size: 0.75rem;
  text-transform: uppercase;
  color: #64748b;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.sidebar-footer {
  padding: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.user-info {
  margin-bottom: 1rem;
}

.user-name {
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.user-email {
  font-size: 0.875rem;
  color: #94a3b8;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  width: 100%;
}

@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    height: auto;
    position: relative;
  }
  
  .nav-links {
    max-height: none;
  }
}
</style>