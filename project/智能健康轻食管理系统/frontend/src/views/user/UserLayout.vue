<template>
  <el-container class="user-layout">
    <el-header class="header">
      <div class="logo">🥗 健康轻食</div>
      <el-menu mode="horizontal" :default-active="activeMenu" router class="menu">
        <el-menu-item index="/user/home">
          <el-icon><HomeFilled /></el-icon><span>首页</span>
        </el-menu-item>
        <el-menu-item index="/user/health">
          <el-icon><User /></el-icon><span>健康档案</span>
        </el-menu-item>
        <el-menu-item index="/user/recommend">
          <el-icon><MagicStick /></el-icon><span>智能推荐</span>
        </el-menu-item>
        <el-menu-item index="/user/dishes">
          <el-icon><Orange /></el-icon><span>轻食菜单</span>
        </el-menu-item>
        <el-menu-item index="/user/orders">
          <el-icon><List /></el-icon><span>我的订单</span>
        </el-menu-item>
        <el-menu-item index="/user/favorites">
          <el-icon><Star /></el-icon><span>我的收藏</span>
        </el-menu-item>
        <el-menu-item index="/user/records">
          <el-icon><DataLine /></el-icon><span>饮食记录</span>
        </el-menu-item>
      </el-menu>
      <div class="user-info">
        <el-dropdown @command="handleCommand">
          <span class="el-dropdown-link">
            <el-avatar :size="32" style="background:#43cea2">{{ userInfo.nickname || userInfo.username }}</el-avatar>
            <span class="name">{{ userInfo.nickname || userInfo.username }}</span>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout" icon="SwitchButton">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>
    <el-main>
      <router-view />
    </el-main>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const userInfo = computed(() => JSON.parse(localStorage.getItem('userInfo') || '{}'))
const activeMenu = computed(() => route.path)

function handleCommand(cmd) {
  if (cmd === 'logout') {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    router.push('/login')
  }
}
</script>

<style scoped>
.user-layout {
  height: 100vh;
}

.header {
  background: #fff;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #ebeef5;
  padding: 0 24px;
}

.logo {
  font-size: 22px;
  font-weight: bold;
  color: #43cea2;
  margin-right: 32px;
}

.menu {
  flex: 1;
  border-bottom: none !important;
}

.menu :deep(.el-menu-item) {
  border-bottom: none !important;
}

.user-info {
  margin-left: auto;
}

.name {
  margin-left: 8px;
  color: #606266;
}

.el-main {
  background: #f5f7fa;
  padding: 20px;
}
</style>
