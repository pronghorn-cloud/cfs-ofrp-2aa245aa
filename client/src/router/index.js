import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/shelter',
    name: 'Shelter',
    component: () => import('@/views/Shelter.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/funding-requests',
    name: 'FundingRequests',
    component: () => import('@/views/FundingRequests.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/funding-requests/new',
    name: 'NewFundingRequest',
    component: () => import('@/views/NewFundingRequest.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/funding-requests/:id',
    name: 'FundingRequestDetail',
    component: () => import('@/views/FundingRequestDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: () => import('@/views/admin/Dashboard.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/shelters',
    name: 'AdminShelters',
    component: () => import('@/views/admin/Shelters.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/requests',
    name: 'AdminRequests',
    component: () => import('@/views/admin/Requests.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/users',
    name: 'AdminUsers',
    component: () => import('@/views/admin/Users.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/Profile.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guards
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/')
  } else if (to.meta.requiresAdmin && !['admin', 'reviewer'].includes(authStore.user?.role)) {
    next('/')
  } else {
    next()
  }
})

export default router
