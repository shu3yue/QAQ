<template>
  <div>
    <!-- 顶部 Banner 轮播 -->
    <el-carousel height="220px" indicator-position="outside" class="hero-carousel" :interval="4000">
      <el-carousel-item v-for="(banner, idx) in banners" :key="idx">
        <div class="banner" :style="{ background: banner.bg }">
          <div class="banner-text">
            <div class="banner-title">{{ banner.title }}</div>
            <div class="banner-sub">{{ banner.sub }}</div>
            <el-button :type="banner.btnType || 'primary'" round size="large" @click="$router.push(banner.link)">
              {{ banner.btnText }} →
            </el-button>
          </div>
          <div class="banner-emoji">{{ banner.emoji }}</div>
        </div>
      </el-carousel-item>
    </el-carousel>

    <!-- 快速入口 -->
    <el-row :gutter="16" class="quick-entrance">
      <el-col :xs="12" :sm="6" v-for="q in quickLinks" :key="q.label">
        <div class="quick-card" @click="$router.push(q.link)">
          <div class="quick-icon" :style="{ background: q.bg }">{{ q.icon }}</div>
          <div class="quick-info">
            <div class="quick-label">{{ q.label }}</div>
            <div class="quick-desc">{{ q.desc }}</div>
          </div>
          <el-icon class="quick-arrow"><ArrowRight /></el-icon>
        </div>
      </el-col>
    </el-row>

    <!-- 今日热量 + 健康概览 + 近7天趋势 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <!-- 今日热量 -->
      <el-col :xs="24" :md="8">
        <el-card shadow="hover" class="calorie-card">
          <template #header>
            <div class="card-title">🔥 今日热量</div>
          </template>
          <div style="display:flex; align-items:center; gap:16px">
            <div ref="calRingRef" style="width:120px; height:120px"></div>
            <div class="cal-detail">
              <div class="cal-num">{{ todayCal }}</div>
              <div class="cal-unit">/ 2000 kcal</div>
              <el-progress
                :percentage="calPercent"
                :stroke-width="10"
                :show-text="false"
                :color="calPercent > 100 ? '#f56c6c' : '#43cea2'"
                style="margin-top:8px"
              />
              <div class="cal-remain">
                {{ calPercent > 100 ? '已超标!' : `剩余 ${2000 - todayCal} kcal` }}
              </div>
              <el-button type="primary" size="small" @click="$router.push('/user/records')" style="margin-top:8px">
                <el-icon><Plus /></el-icon> 去记录
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 健康概览 -->
      <el-col :xs="24" :md="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-title">📊 健康概览</div>
          </template>
          <div v-if="health" class="health-box">
            <div class="bmi-circle">
              <el-progress
                type="circle"
                :percentage="bmiPercent"
                :width="100"
                :stroke-width="8"
                :color="bmiColor"
              >
                <template #default>
                  <div class="bmi-val">{{ health.bmi || '--' }}</div>
                  <div class="bmi-lbl">BMI</div>
                </template>
              </el-progress>
            </div>
            <div class="health-meta">
              <el-descriptions :column="1" size="small" border>
                <el-descriptions-item label="身高">{{ health.height }} cm</el-descriptions-item>
                <el-descriptions-item label="体重">{{ health.weight }} kg</el-descriptions-item>
                <el-descriptions-item label="目标">{{ goalText }}</el-descriptions-item>
                <el-descriptions-item label="状态">
                  <el-tag :type="bmiTagType" size="small">{{ bmiLevel }}</el-tag>
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </div>
          <div v-else class="empty-box">
            <p>📝 还没有健康档案</p>
            <el-button type="primary" size="small" @click="$router.push('/user/health')">去完善</el-button>
          </div>
        </el-card>
      </el-col>

      <!-- 近7天趋势 -->
      <el-col :xs="24" :md="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-title">📈 近7天热量</div>
          </template>
          <div ref="trendRef" style="width:100%; height:180px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 热销 TOP5 + 个性化推荐 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <!-- 热销 TOP5 -->
      <el-col :xs="24" :md="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-title">🏆 热销 TOP5</div>
          </template>
          <div v-if="topDishes.length" class="top-list">
            <div v-for="(d, i) in topDishes" :key="d.id" class="top-item">
              <div class="top-rank" :class="'rank-' + (i+1)">{{ i + 1 }}</div>
              <div class="top-main">
                <div class="top-name">{{ d.name }}</div>
                <div class="top-sub">
                  <el-tag size="small" type="success">{{ d.category }}</el-tag>
                  <span class="kcal">{{ d.calories }} kcal</span>
                </div>
              </div>
              <div class="top-side">
                <div class="top-price">¥{{ d.price }}</div>
                <div class="top-sales">已售 {{ d.saleCount || 0 }}</div>
              </div>
            </div>
          </div>
          <div v-else class="empty-box">加载中...</div>
        </el-card>
      </el-col>

      <!-- 个性化推荐 -->
      <el-col :xs="24" :md="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-title">✨ 为你推荐
              <el-button link type="primary" size="small" @click="$router.push('/user/recommend')">查看全部 →</el-button>
            </div>
          </template>
          <div v-if="recommendList.length" class="rec-grid">
            <div v-for="item in recommendList.slice(0, 4)" :key="item.id" class="rec-card" @click="$router.push('/user/dishes')">
              <div class="rec-emoji">{{ dishEmoji(item) }}</div>
              <div class="rec-name">{{ item.name }}</div>
              <div class="rec-tags">
                <el-tag size="small" type="warning">{{ item.calories }}kcal</el-tag>
                <span class="rec-price">¥{{ item.price }}</span>
              </div>
            </div>
          </div>
          <div v-else class="empty-box">
            <p>点击按钮获取推荐</p>
            <el-button type="success" size="small" @click="loadRecommend">立即获取</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { getHealthProfile, recommendDishes } from '../../api/health'
import { topSaleDishes } from '../../api/dish'
import { listRecords, getTrend } from '../../api/record'
import { listFavorites, countFavorites } from '../../api/favorite'

const userInfo = computed(() => JSON.parse(localStorage.getItem('userInfo') || '{}'))
const health = ref(null)
const recommendList = ref([])
const topDishes = ref([])
const todayCal = ref(0)
const trendData = ref([])

const calRingRef = ref(null)
const trendRef = ref(null)
let calChart = null
let trendChart = null

const banners = [
  {
    title: '健康轻食 · 品质生活',
    sub: '精选 50 款低卡轻食，满足每日营养需求',
    emoji: '🥗',
    bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    btnText: '开始选购',
    btnType: 'primary',
    link: '/user/dishes'
  },
  {
    title: '定制你的饮食计划',
    sub: '智能推荐，根据你的 BMI 和目标定制',
    emoji: '💪',
    bg: 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)',
    btnText: '获取推荐',
    btnType: 'success',
    link: '/user/recommend'
  },
  {
    title: '每天记录 · 每天进步',
    sub: '养成记录习惯，见证健康变化',
    emoji: '📝',
    bg: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    btnText: '去记录',
    btnType: 'warning',
    link: '/user/records'
  }
]

const quickLinks = computed(() => [
  { icon: '🥗', label: '轻食菜单', desc: '浏览 50+ 菜品', link: '/user/dishes', bg: 'linear-gradient(135deg, #a8edea, #fed6e3)' },
  { icon: '✨', label: '智能推荐', desc: '个性化搭配', link: '/user/recommend', bg: 'linear-gradient(135deg, #fddb92, #d1fdff)' },
  { icon: '📝', label: '饮食记录', desc: '追踪热量摄入', link: '/user/records', bg: 'linear-gradient(135deg, #89f7fe, #66a6ff)' },
  { icon: '⭐', label: '我的收藏', desc: `${favCount.value} 道收藏菜品`, link: '/user/favorites', bg: 'linear-gradient(135deg, #fbc2eb, #a6c1ee)' },
])

const favCount = ref(0)

const calPercent = computed(() => Math.round(todayCal.value * 100 / 2000))

const bmiLevel = computed(() => {
  const bmi = Number(health.value?.bmi)
  if (!bmi) return '--'
  if (bmi < 18.5) return '偏瘦'
  if (bmi < 24) return '正常'
  if (bmi < 28) return '偏胖'
  return '肥胖'
})
const bmiTagType = computed(() => {
  if (bmiLevel.value === '正常') return 'success'
  if (bmiLevel.value === '偏瘦') return 'info'
  if (bmiLevel.value === '偏胖') return 'warning'
  return 'danger'
})
const bmiColor = computed(() => {
  if (bmiLevel.value === '正常') return '#43cea2'
  if (bmiLevel.value === '偏瘦') return '#909399'
  if (bmiLevel.value === '偏胖') return '#e6a23c'
  return '#f56c6c'
})
const bmiPercent = computed(() => {
  const bmi = Number(health.value?.bmi)
  if (!bmi) return 50
  // 把 BMI 映射到 circle percent，24 为中心
  return Math.min(100, Math.max(5, Math.round(bmi / 40 * 100)))
})
const goalText = computed(() => {
  const map = { LOSE_WEIGHT: '🎯 减脂', KEEP: '🎯 维持', GAIN_MUSCLE: '🎯 增肌' }
  return map[health.value?.dietGoal] || '未设置'
})

function dishEmoji(dish) {
  const map = { '沙拉': '🥗', '主食': '🍚', '汤品': '🍲', '饮品': '🥤', '小食': '🍟' }
  return map[dish.category] || '🍽️'
}

async function loadHealth() {
  try {
    const res = await getHealthProfile()
    health.value = res.data
  } catch (e) {}
}

async function loadRecommend() {
  try {
    const res = await recommendDishes()
    recommendList.value = res.data || []
  } catch (e) {}
}

async function loadTopDishes() {
  try {
    const res = await topSaleDishes(5)
    topDishes.value = res.data || []
  } catch (e) {}
}

async function loadTodayCal() {
  try {
    const res = await listRecords()
    todayCal.value = res.data?.summary?.totalCalories || 0
    await nextTick()
    renderCalRing()
  } catch (e) {}
}

async function loadTrend() {
  try {
    const res = await getTrend(7)
    trendData.value = res.data || []
    await nextTick()
    renderTrend()
  } catch (e) {}
}

async function loadFavCount() {
  try {
    const res = await countFavorites()
    favCount.value = res.data || 0
  } catch (e) {}
}

function renderCalRing() {
  if (!calRingRef.value) return
  if (!calChart) calChart = echarts.init(calRingRef.value)
  const percent = Math.min(100, calPercent.value)
  calChart.setOption({
    series: [{
      type: 'gauge', startAngle: 90, endAngle: -270,
      radius: '90%',
      progress: { show: true, width: 14, roundCap: true },
      pointer: { show: false },
      axisLine: { lineStyle: { width: 14, color: [[1, '#ebeef5']] } },
      axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false },
      detail: { valueAnimation: true, fontSize: 18, fontWeight: 'bold', color: calPercent.value > 100 ? '#f56c6c' : '#43cea2', formatter: '{value}%' },
      data: [{ value: percent }]
    }]
  })
}

function renderTrend() {
  if (!trendRef.value) return
  if (!trendChart) trendChart = echarts.init(trendRef.value)
  const dates = trendData.value.map(d => d.date.slice(5))
  const cals = trendData.value.map(d => d.calories)
  trendChart.setOption({
    grid: { top: 20, bottom: 30, left: 40, right: 10 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: dates, axisLine: { lineStyle: { color: '#c0c4cc' } } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f0f0f0' } } },
    series: [{
      type: 'line',
      data: cals,
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      itemStyle: { color: '#43cea2' },
      lineStyle: { width: 3, color: '#43cea2' },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: 'rgba(67,206,162,0.4)' },
        { offset: 1, color: 'rgba(67,206,162,0.02)' }
      ]) },
      markLine: {
        silent: true,
        data: [{ yAxis: 2000, lineStyle: { color: '#f56c6c', type: 'dashed' }, label: { formatter: '目标 2000' } }]
      }
    }]
  })
}

onMounted(() => {
  loadHealth()
  loadRecommend()
  loadTopDishes()
  loadTodayCal()
  loadTrend()
  loadFavCount()
  window.addEventListener('resize', () => {
    calChart && calChart.resize()
    trendChart && trendChart.resize()
  })
})
</script>

<style scoped>
.hero-carousel { border-radius: 12px; overflow: hidden; }
.banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28px 40px;
  height: 100%;
  color: #fff;
}
.banner-title { font-size: 26px; font-weight: bold; margin-bottom: 6px; }
.banner-sub { font-size: 14px; opacity: 0.9; margin-bottom: 16px; }
.banner-emoji { font-size: 120px; filter: drop-shadow(0 4px 20px rgba(0,0,0,0.2)); }

.quick-entrance { margin-top: 20px; }
.quick-card {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fff;
  border-radius: 12px;
  padding: 16px 20px;
  cursor: pointer;
  transition: transform .2s, box-shadow .2s;
  border: 1px solid #f0f2f5;
}
.quick-card:hover { transform: translateY(-3px); box-shadow: 0 6px 16px rgba(0,0,0,0.08); }
.quick-icon {
  width: 48px; height: 48px;
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  font-size: 22px;
}
.quick-info { flex: 1; }
.quick-label { font-weight: 600; color: #303133; }
.quick-desc { font-size: 12px; color: #909399; }
.quick-arrow { color: #c0c4cc; font-size: 18px; }

.card-title { font-weight: bold; font-size: 15px; display: flex; align-items: center; }
.card-title .el-button { margin-left: auto; }

.calorie-card { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); border: none; }
.calorie-card :deep(.el-card__header), .calorie-card :deep(.el-card__body) { color: #fff; }
.calorie-card :deep(.el-card__body) .el-progress-bar__outer { background: rgba(255,255,255,0.25); }
.cal-num { font-size: 32px; font-weight: bold; }
.cal-unit { font-size: 12px; opacity: 0.8; }
.cal-remain { font-size: 12px; opacity: 0.9; margin-top: 4px; }

.health-box { display: flex; gap: 16px; align-items: center; }
.bmi-circle { flex-shrink: 0; }
.bmi-val { font-size: 18px; font-weight: bold; color: #43cea2; }
.bmi-lbl { font-size: 11px; color: #909399; }
.health-meta { flex: 1; }

.empty-box { text-align: center; color: #909399; padding: 30px 0; }

.top-list { display: flex; flex-direction: column; gap: 8px; }
.top-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 4px;
  border-bottom: 1px dashed #f0f0f0;
}
.top-item:last-child { border-bottom: none; }
.top-rank {
  width: 26px; height: 26px;
  border-radius: 6px;
  background: #f0f2f5;
  color: #606266;
  display: flex; align-items: center; justify-content: center;
  font-weight: bold; font-size: 13px;
  flex-shrink: 0;
}
.top-rank.rank-1 { background: #ffd700; color: #fff; }
.top-rank.rank-2 { background: #c0c4cc; color: #fff; }
.top-rank.rank-3 { background: #e6a23c; color: #fff; }
.top-main { flex: 1; min-width: 0; }
.top-name { font-weight: 500; }
.top-sub { display: flex; gap: 8px; align-items: center; margin-top: 2px; font-size: 12px; color: #909399; }
.top-side { text-align: right; flex-shrink: 0; }
.top-price { color: #f56c6c; font-weight: bold; }
.top-sales { font-size: 11px; color: #c0c4cc; }

.rec-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.rec-card {
  background: #fafbfc;
  border-radius: 10px;
  padding: 12px;
  cursor: pointer;
  transition: all .2s;
  border: 1px solid #f0f0f0;
}
.rec-card:hover { background: #fff; box-shadow: 0 4px 12px rgba(67,206,162,0.15); border-color: #43cea2; }
.rec-emoji { font-size: 28px; margin-bottom: 4px; }
.rec-name { font-weight: 500; font-size: 14px; }
.rec-tags { display: flex; justify-content: space-between; align-items: center; margin-top: 6px; }
.rec-price { color: #f56c6c; font-weight: bold; font-size: 13px; }
</style>
