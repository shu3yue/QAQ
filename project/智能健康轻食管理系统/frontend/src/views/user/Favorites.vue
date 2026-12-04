<template>
  <div>
    <el-card>
      <template #header>
        <div class="card-header">
          <b>⭐ 我的收藏</b>
          <span class="count">共 {{ dishList.length }} 道菜品</span>
        </div>
      </template>
      <div v-if="loading" style="text-align:center; padding:40px">
        <el-icon class="is-loading" :size="32" color="#43cea2"><Loading /></el-icon>
        <p style="color:#909399; margin-top:8px">加载中...</p>
      </div>
      <div v-else-if="dishList.length === 0" class="empty">
        <el-empty description="还没有收藏任何菜品">
          <el-button type="success" @click="$router.push('/user/dishes')">去逛逛</el-button>
        </el-empty>
      </div>
      <el-row v-else :gutter="20">
        <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="dish in dishList" :key="dish.id" style="margin-bottom:20px">
          <el-card shadow="hover" class="dish-card" :body-style="{ padding: '12px' }">
            <div class="dish-img" :style="dishBg(dish)">
              <el-tag size="small" class="price-tag">¥{{ dish.price }}</el-tag>
              <el-button
                class="heart-btn"
                circle
                size="small"
                :type="isFav(dish.id) ? 'danger' : 'default'"
                @click="toggleFav(dish)"
              >
                <el-icon><StarFilled /></el-icon>
              </el-button>
            </div>
            <div class="dish-info">
              <div class="dish-name">{{ dish.name }}</div>
              <div class="dish-tags">
                <el-tag size="small" type="warning">{{ dish.calories }} kcal</el-tag>
                <el-tag size="small" type="success">蛋白 {{ dish.protein }}g</el-tag>
                <el-tag size="small" type="info">{{ dish.category }}</el-tag>
              </div>
              <div class="dish-actions">
                <el-button size="small" type="primary" plain @click="orderDish(dish)">
                  <el-icon><ShoppingCart /></el-icon> 加入订单
                </el-button>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listFavorites, removeFavorite, addFavorite, checkFavorite } from '../../api/favorite'

const dishList = ref([])
const favSet = ref(new Set())
const loading = ref(false)

function dishBg(dish) {
  const colors = ['#a8edea', '#fed6e3', '#d299c2', '#fef9d7', '#89f7fe', '#fddb92', '#d1fdff', '#fbc2eb']
  const idx = dish.id % colors.length
  return `background: linear-gradient(135deg, ${colors[idx]}, ${colors[(idx+3)%colors.length]}); height: 140px; display:flex; align-items:center; justify-content:center; border-radius:8px; position:relative; font-size:48px;`
}

function isFav(id) {
  return favSet.value.has(id)
}

async function load() {
  loading.value = true
  try {
    const res = await listFavorites()
    dishList.value = res.data || []
    favSet.value = new Set(dishList.value.map(d => d.id))
  } catch (e) {
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

async function toggleFav(dish) {
  try {
    if (isFav(dish.id)) {
      await ElMessageBox.confirm(`取消收藏 ${dish.name}？`, '提示', { type: 'warning' })
      await removeFavorite(dish.id)
      ElMessage.success('已取消收藏')
    } else {
      await addFavorite(dish.id)
      ElMessage.success('收藏成功')
    }
    load()
  } catch (e) {}
}

function orderDish(dish) {
  ElMessage.success(`已选择 ${dish.name}，请前往轻食菜单完成下单`)
  // 跳转到菜品页并预选
  const token = localStorage.getItem('token')
  // 简单方式：存一下 dishId 到 session，Dishes.vue 可读取
  sessionStorage.setItem('prefillDishId', dish.id)
  window.location.href = '/#/user/dishes'
}

onMounted(load)
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.count { color: #909399; font-size: 14px; font-weight: normal; }

.dish-card { cursor: pointer; transition: transform .2s; }
.dish-card:hover { transform: translateY(-4px); }

.dish-img {
  position: relative;
}
.price-tag { position: absolute; top: 8px; left: 8px; }
.heart-btn { position: absolute; top: 8px; right: 8px; }

.dish-info { padding: 10px 4px 4px; }
.dish-name { font-weight: 600; font-size: 15px; margin-bottom: 6px; }
.dish-tags { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 10px; }
.dish-actions { display: flex; justify-content: flex-end; }

.empty { padding: 40px 0; }
</style>
