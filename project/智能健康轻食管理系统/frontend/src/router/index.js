import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/user',
    name: 'UserLayout',
    component: () => import('../views/user/UserLayout.vue'),
    meta: { requiresAuth: true, role: 'USER' },
    children: [
      { path: '', redirect: '/user/home' },
      { path: 'home', name: 'UserHome', component: () => import('../views/user/Home.vue') },
      { path: 'health', name: 'UserHealth', component: () => import('../views/user/Health.vue') },
      { path: 'dishes', name: 'UserDishes', component: () => import('../views/user/Dishes.vue') },
      { path: 'orders', name: 'UserOrders', component: () => import('../views/user/Orders.vue') },
      { path: 'recommend', name: 'UserRecommend', component: () => import('../views/user/Recommend.vue') },
      { path: 'favorites', name: 'UserFavorites', component: () => import('../views/user/Favorites.vue') },
      { path: 'records', name: 'UserRecords', component: () => import('../views/user/Records.vue') }
    ]
  },
  {
    path: '/admin',
    name: 'AdminLayout',
    component: () => import('../views/admin/AdminLayout.vue'),
    meta: { requiresAuth: true, role: 'ADMIN' },
    children: [
      { path: '', redirect: '/admin/dashboard' },
      { path: 'dashboard', name: 'AdminDashboard', component: () => import('../views/admin/Dashboard.vue') },
      { path: 'dishes', name: 'AdminDishes', component: () => import('../views/admin/Dishes.vue') },
      { path: 'orders', name: 'AdminOrders', component: () => import('../views/admin/Orders.vue') }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 登录页直接放行，避免任何情况下出现重定向死循环
  if (to.path === '/login') return next()

  const token = localStorage.getItem('token')
  let userInfo = {}
  try {
    userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}') || {}
  } catch (e) {
    userInfo = {}
  }
  // 角色统一大写，兼容历史脏数据（如小写 admin）
  const role = String(userInfo.role || '').toUpperCase()
  const needRole = to.meta.role ? String(to.meta.role).toUpperCase() : ''

  if (to.meta.requiresAuth && !token) {
    return next('/login')
  }
  if (needRole && role !== needRole) {
    // 角色信息异常：清空登录态回登录页，而不是继续重定向造成死循环
    if (role !== 'ADMIN' && role !== 'USER') {
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      return next('/login')
    }
    return next(role === 'ADMIN' ? '/admin/dashboard' : '/user/home')
  }
  next()
})

export default router
