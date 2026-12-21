<template>
  <div>
    <el-card>
      <template #header><b>✨ 智能轻食推荐</b></template>
      <div v-if="health" class="health-tip">
        <el-alert type="success" :closable="false" style="margin-bottom:16px">
          <template #title>
            正在为「{{ goalText }}」目标推荐 · 当前 BMI：<b>{{ health.bmi || '--' }}</b>（{{ bmiLevel }}）
          </template>
        </el-alert>
      </div>

      <el-row :gutter="16">
        <el-col :span="8" v-for="(item, idx) in recommendList" :key="item.id" style="margin-bottom:16px">
          <el-card class="dish-card card-hover">
            <div class="rank-badge" :class="'rank-' + (idx + 1)">TOP {{ idx + 1 }}</div>
            <h3 style="margin:8px 0">{{ item.name }}</h3>
            <el-tag size="small" style="margin-bottom:8px">{{ item.category }}</el-tag>
            <p style="color:#909399; font-size:13px; margin-bottom:12px; min-height:36px">{{ item.description }}</p>
            <div class="nutrition">
              <div class="nut-item">
                <div class="nut-val">{{ item.calories }}</div>
                <div class="nut-lbl">热量kcal</div>
              </div>
              <div class="nut-item">
                <div class="nut-val">{{ item.protein }}g</div>
                <div class="nut-lbl">蛋白质</div>
              </div>
              <div class="nut-item">
                <div class="nut-val">{{ item.fat }}g</div>
                <div class="nut-lbl">脂肪</div>
              </div>
              <div class="nut-item">
                <div class="nut-val">{{ item.fiber }}g</div>
                <div class="nut-lbl">纤维</div>
              </div>
            </div>
            <div class="card-footer">
              <span class="price">¥{{ item.price }}</span>
              <div class="card-actions">
                <el-button size="small" :type="isFav(item.id) ? 'warning' : 'default'" @click="toggleFavorite(item)">
                  <el-icon style="margin-right:4px"><StarFilled v-if="isFav(item.id)" /><Star v-else /></el-icon>
                  {{ isFav(item.id) ? '已收藏' : '收藏' }}
                </el-button>
                <el-button type="primary" size="small" @click="$router.push('/user/dishes')">去下单</el-button>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-empty v-if="!recommendList.length" description="暂无推荐，请先完善健康档案" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getHealthProfile, recommendDishes } from '../../api/health'
import { addFavorite, removeFavorite, listFavorites } from '../../api/favorite'

const health = ref(null)
const recommendList = ref([])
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

const goalText = computed(() => {
  const map = { LOSE_WEIGHT: '减脂', KEEP: '维持健康', GAIN_MUSCLE: '增肌' }
  return map[health.value?.dietGoal] || '健康饮食'
})

const bmiLevel = computed(() => {
  const bmi = Number(health.value?.bmi)
  if (!bmi) return '--'
  if (bmi < 18.5) return '偏瘦'
  if (bmi < 24) return '正常'
  if (bmi < 28) return '偏胖'
  return '肥胖'
})

async function load() {
  try {
    const [hRes, rRes] = await Promise.all([getHealthProfile(), recommendDishes()])
    health.value = hRes.data
    recommendList.value = rRes.data
  } catch (e) {}
  loadFavorites()
}

onMounted(load)
</script>

<style scoped>
.dish-card {
  position: relative;
}
.rank-badge {
  position: absolute;
  top: -10px;
  right: -10px;
  background: #f56c6c;
  color: #fff;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
}
.rank-1 { background: linear-gradient(135deg, #ff6b6b, #ffa502); }
.rank-2 { background: linear-gradient(135deg, #a8e063, #56ab2f); }
.rank-3 { background: linear-gradient(135deg, #4facfe, #00f2fe); }
.nutrition {
  display: flex;
  justify-content: space-around;
  padding: 12px 0;
  background: #f9f9f9;
  border-radius: 8px;
}
.nut-item {
  text-align: center;
}
.nut-val {
  font-weight: bold;
  color: #303133;
}
.nut-lbl {
  font-size: 12px;
  color: #909399;
}
.price {
  font-size: 20px;
  color: #f56c6c;
  font-weight: bold;
}
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}
.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.card-actions :deep(.el-button + .el-button) {
  margin-left: 0;
}
</style>
