<template>
  <el-container class="admin-layout">
    <el-aside width="220px" class="aside">
      <div class="logo">
        <span>📊</span>
        <span class="title">健康轻食后台</span>
      </div>
      <el-menu :default-active="activeMenu" router background-color="#1d2b3a" text-color="#bfcbd9" active-text-color="#43cea2">
        <el-menu-item index="/admin/dashboard">
          <el-icon><DataAnalysis /></el-icon><span>数据大屏</span>
        </el-menu-item>
        <el-menu-item index="/admin/dishes">
          <el-icon><Orange /></el-icon><span>菜品管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/orders">
          <el-icon><Tickets /></el-icon><span>订单管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="page-title">{{ currentTitle }}</div>
        <div class="user-area">
          <el-tag type="danger" size="small" effect="dark">管理员</el-tag>
          <span class="username">{{ userInfo.nickname || userInfo.username }}</span>
          <el-button size="small" @click="logout">退出</el-button>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const activeMenu = computed(() => route.path)
const userInfo = computed(() => JSON.parse(localStorage.getItem('userInfo') || '{}'))

const titleMap = {
  '/admin/dashboard': '数据可视化大屏',
  '/admin/dishes': '菜品管理',
  '/admin/orders': '订单管理'
}
const currentTitle = computed(() => titleMap[route.path] || '')

function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('userInfo')
  router.push('/login')
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
}
.aside {
  background: #1d2b3a;
  color: #fff;
  overflow-y: auto;
}
.logo {
  padding: 20px;
  font-size: 18px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 8px;
  border-bottom: 1px solid #2c3e50;
}
.title {
  color: #43cea2;
}
.header {
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #ebeef5;
}
.page-title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}
.user-area {
  display: flex;
  align-items: center;
  gap: 12px;
}
.username {
  color: #606266;
}
.el-main {
  background: #f0f2f5;
  padding: 16px;
}
</style>
