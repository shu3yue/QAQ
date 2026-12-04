<template>
  <div class="login-wrapper">
    <div class="login-box">
      <div class="login-left">
        <div class="brand">
          <h1>🥗 健康轻食管理</h1>
          <p>智能推荐 · 营养分析 · 健康生活</p>
        </div>
      </div>
      <div class="login-right">
        <el-tabs v-model="activeTab" class="login-tabs">
          <el-tab-pane label="登录" name="login">
            <el-form :model="loginForm" :rules="loginRules" ref="loginFormRef" @submit.prevent="handleLogin">
              <el-form-item prop="username">
                <el-input v-model="loginForm.username" placeholder="用户名" size="large" prefix-icon="User" />
              </el-form-item>
              <el-form-item prop="password">
                <el-input v-model="loginForm.password" type="password" placeholder="密码" size="large"
                          prefix-icon="Lock" show-password />
              </el-form-item>
              <el-button type="primary" size="large" class="btn-submit" native-type="submit" @click="handleLogin" :loading="loading">登 录</el-button>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="注册" name="register">
            <el-form :model="registerForm" :rules="registerRules" ref="registerFormRef" @submit.prevent="handleRegister">
              <el-form-item prop="username">
                <el-input v-model="registerForm.username" placeholder="用户名" size="large" prefix-icon="User" />
              </el-form-item>
              <el-form-item prop="password">
                <el-input v-model="registerForm.password" type="password" placeholder="密码" size="large"
                          prefix-icon="Lock" show-password />
              </el-form-item>
              <el-form-item prop="role">
                <el-select v-model="registerForm.role" placeholder="选择角色" size="large" style="width: 100%">
                  <el-option label="普通用户" value="USER" />
                  <el-option label="管理员" value="ADMIN" />
                </el-select>
              </el-form-item>
              <el-button type="primary" size="large" class="btn-submit" @click="handleRegister" :loading="loading">注 册</el-button>
            </el-form>
          </el-tab-pane>
        </el-tabs>

        <div class="tips">
          <p>💡 测试账号：admin / admin123（管理员）</p>
          <p>💡 测试账号：user01 / admin123（普通用户）</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login, register } from '../api/auth'

const router = useRouter()
const activeTab = ref('login')
const loading = ref(false)

const loginForm = reactive({ username: '', password: '' })
const registerForm = reactive({ username: '', password: '', role: 'USER' })

const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}
const registerRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const loginFormRef = ref()
const registerFormRef = ref()

async function handleLogin() {
  try {
    await loginFormRef.value.validate()
  } catch { return }
  loading.value = true
  try {
    const res = await login(loginForm)
    const data = res.data
    localStorage.setItem('token', data.token)
    localStorage.setItem('userInfo', JSON.stringify(data))
    ElMessage.success('登录成功！正在跳转...')
    // 根据角色跳转（await + catch 防止 NavigationDuplicated 等异常静默吞掉）
    const target = String(data.role || '').toUpperCase() === 'ADMIN' ? '/admin/dashboard' : '/user/home'
    try {
      await router.push(target)
    } catch (err) {
      console.error('router.push failed:', err)
      ElMessage.error('页面跳转失败：' + (err && err.message ? err.message : '未知错误'))
    }
  } catch (e) {
    console.error('登录失败:', e)
  } finally {
    loading.value = false
  }
}

async function handleRegister() {
  await registerFormRef.value.validate()
  loading.value = true
  try {
    await register(registerForm)
    ElMessage.success('注册成功，请登录！')
    activeTab.value = 'login'
    loginForm.username = registerForm.username
  } catch (e) {
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-wrapper {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  padding: 24px 16px;
  box-sizing: border-box;
  overflow-y: auto;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  margin: auto;
  display: flex;
  width: 900px;
  max-width: 100%;
  height: 500px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-left {
  flex: 1;
  background: linear-gradient(135deg, #43cea2 0%, #185a9d 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.brand h1 {
  font-size: 32px;
  margin-bottom: 16px;
}
.brand p {
  font-size: 16px;
  opacity: 0.9;
}

.login-right {
  flex: 1;
  background: #fff;
  padding: 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.btn-submit {
  width: 100%;
  margin-top: 16px;
}

.tips {
  margin-top: 20px;
  font-size: 12px;
  color: #909399;
  line-height: 1.8;
}
</style>
