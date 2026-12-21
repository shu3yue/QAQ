<template>
  <div>
    <el-card>
      <template #header>
        <div style="display:flex; justify-content:space-between; align-items:center">
          <b>🥗 轻食菜单</b>
          <div>
            <el-input v-model="keyword" placeholder="搜索菜品" style="width:200px; margin-right:12px" clearable />
            <el-select v-model="category" placeholder="全部分类" style="width:150px; margin-right:12px" clearable>
              <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
            </el-select>
            <el-button type="primary" icon="ShoppingCart" @click="showCart = true">
              购物车 <el-badge :value="cart.length" v-if="cart.length" />
            </el-button>
          </div>
        </div>
      </template>

      <el-row :gutter="16">
        <el-col :span="8" v-for="item in filteredList" :key="item.id" style="margin-bottom:16px">
          <el-card class="dish-card card-hover" shadow="hover">
            <div class="dish-info">
              <h3>{{ item.name }}</h3>
              <el-tag size="small">{{ item.category }}</el-tag>
              <p class="desc">{{ item.description }}</p>
              <el-descriptions :column="2" size="small" style="margin-top:8px">
                <el-descriptions-item label="热量">{{ item.calories }} kcal</el-descriptions-item>
                <el-descriptions-item label="蛋白质">{{ item.protein }} g</el-descriptions-item>
                <el-descriptions-item label="脂肪">{{ item.fat }} g</el-descriptions-item>
                <el-descriptions-item label="碳水">{{ item.carbohydrate }} g</el-descriptions-item>
              </el-descriptions>
              <div class="dish-footer">
                <span class="price">¥{{ item.price }}</span>
                <div class="dish-actions">
                  <el-button size="small" :type="isFav(item.id) ? 'warning' : 'default'" @click="toggleFavorite(item)">
                    <el-icon style="margin-right:4px"><StarFilled v-if="isFav(item.id)" /><Star v-else /></el-icon>
                    {{ isFav(item.id) ? '已收藏' : '收藏' }}
                  </el-button>
                  <el-button type="primary" size="small" @click="addToCart(item)">加入购物车</el-button>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>

    <!-- 购物车抽屉 -->
    <el-drawer v-model="showCart" title="🛒 我的购物车" size="400px">
      <div v-if="cart.length" class="cart-list">
        <div v-for="(item, idx) in cart" :key="idx" class="cart-item">
          <div class="cart-name">{{ item.name }}</div>
          <div class="cart-right">
            <el-input-number v-model="item.quantity" :min="1" size="small" style="width:90px" />
            <span class="cart-price">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
            <el-button type="danger" link @click="cart.splice(idx, 1)">删除</el-button>
          </div>
        </div>
      </div>
      <div v-else style="text-align:center; color:#909399; padding:40px 0">购物车是空的</div>

      <template #footer>
        <div class="cart-footer">
          <div>合计：<span class="total">¥{{ totalAmount.toFixed(2) }}</span></div>
          <el-button type="primary" :disabled="!cart.length" @click="handleCheckout">提交订单</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listDishes } from '../../api/dish'
import { createOrder } from '../../api/order'
import { addFavorite, removeFavorite, listFavorites } from '../../api/favorite'

const dishes = ref([])
const keyword = ref('')
const category = ref('')
const categories = ref(['主食', '沙拉', '汤品', '饮品', '小食'])
const cart = ref([])
const showCart = ref(false)
const favIds = ref([])

const isFav = (id) => favIds.value.includes(id)

async function toggleFavorite(item) {
  try {
    if (isFav(item.id)) {
      await removeFavorite(item.id)
      favIds.value = favIds.value.filter(i => i !== item.id)
      ElMessage.success('已取消收藏')
    } else {
      await addFavorite(item.id)
      favIds.value = [...favIds.value, item.id]
      ElMessage.success('收藏成功')
    }
  } catch (e) {
    ElMessage.error(e?.message || '操作失败')
  }
}

async function loadFavorites() {
  try {
    const res = await listFavorites()
    favIds.value = (res.data || []).map(d => d.id)
  } catch (e) {}
}

const filteredList = computed(() => {
  return dishes.value.filter(d => {
    if (keyword.value && !d.name.includes(keyword.value)) return false
    if (category.value && d.category !== category.value) return false
    return true
  })
})

const totalAmount = computed(() => {
  return cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

function addToCart(item) {
  const exist = cart.value.find(c => c.id === item.id)
  if (exist) {
    exist.quantity++
  } else {
    cart.value.push({ ...item, quantity: 1 })
  }
  ElMessage.success('已加入购物车')
}

async function handleCheckout() {
  try {
    await ElMessageBox.confirm(`确认下单？合计 ¥${totalAmount.value.toFixed(2)}`, '订单确认', { type: 'warning' })
    const items = cart.value.map(c => ({ dishId: c.id, quantity: c.quantity }))
    await createOrder({ items })
    ElMessage.success('下单成功！')
    cart.value = []
    showCart.value = false
  } catch (e) {
    if (e !== 'cancel') ElMessage.error(e?.message || '下单失败')
  }
}

async function loadDishes() {
  try {
    const res = await listDishes()
    dishes.value = res.data
  } catch (e) {}
}

onMounted(() => {
  loadDishes()
  loadFavorites()
})
</script>

<style scoped>
.dish-card {
  height: 100%;
}
.dish-card :deep(.el-card__body) {
  padding: 16px;
}
.dish-info h3 {
  margin: 0 0 8px;
  color: #303133;
}
.desc {
  font-size: 12px;
  color: #909399;
  margin: 8px 0;
  min-height: 36px;
}
.dish-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}
.dish-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dish-actions :deep(.el-button + .el-button) {
  margin-left: 0;
}
.price {
  font-size: 20px;
  font-weight: bold;
  color: #f56c6c;
}

.cart-list {
  max-height: 50vh;
  overflow-y: auto;
}
.cart-item {
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}
.cart-right {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}
.cart-price {
  color: #f56c6c;
  font-weight: bold;
}
.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.total {
  font-size: 20px;
  color: #f56c6c;
  font-weight: bold;
}
</style>
