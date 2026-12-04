<template>
  <div class="dashboard-container">
    <h1 class="dashboard-title">
      🥗 智能健康轻食管理系统 · 数据大屏
      <span class="subtitle">{{ currentTime }}</span>
    </h1>

    <!-- 顶部统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <div class="stat-card" style="border-left:4px solid #43cea2">
          <div class="stat-icon" style="background:rgba(67,206,162,0.2)">👥</div>
          <div class="stat-info">
            <div class="stat-value">{{ summary.userCount || 0 }}</div>
            <div class="stat-label">注册用户数</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card" style="border-left:4px solid #4facfe">
          <div class="stat-icon" style="background:rgba(79,172,254,0.2)">📦</div>
          <div class="stat-info">
            <div class="stat-value">{{ summary.orderCount || 0 }}</div>
            <div class="stat-label">总订单数</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card" style="border-left:4px solid #ffa502">
          <div class="stat-icon" style="background:rgba(255,165,2,0.2)">🛒</div>
          <div class="stat-info">
            <div class="stat-value">{{ summary.todayOrderCount || 0 }}</div>
            <div class="stat-label">今日订单</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card" style="border-left:4px solid #ff6b6b">
          <div class="stat-icon" style="background:rgba(255,107,107,0.2)">💰</div>
          <div class="stat-info">
            <div class="stat-value">¥{{ summary.todayRevenue?.toFixed(2) || '0.00' }}</div>
            <div class="stat-label">今日营收</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <!-- 营收趋势折线图 -->
      <el-col :span="16">
        <div class="chart-card">
          <div class="chart-title">📈 近7日营收趋势</div>
          <div ref="revenueChartRef" class="chart-body"></div>
        </div>
      </el-col>
      <!-- 健康目标分布饼图 -->
      <el-col :span="8">
        <div class="chart-card">
          <div class="chart-title">🎯 用户健康目标分布</div>
          <div ref="goalChartRef" class="chart-body"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <!-- 菜品销量柱状图 -->
      <el-col :span="16">
        <div class="chart-card">
          <div class="chart-title">🏆 菜品销量TOP10</div>
          <div ref="saleChartRef" class="chart-body"></div>
        </div>
      </el-col>
      <!-- 订单状态 -->
      <el-col :span="8">
        <div class="chart-card">
          <div class="chart-title">📊 订单状态分布</div>
          <div ref="statusChartRef" class="chart-body"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import { dashboardSummary, revenueTrend, goalDistribution, statusCount } from '../../api/dashboard'
import { topSaleDishes } from '../../api/dish'

const summary = ref({})
const currentTime = ref('')
const revenueChartRef = ref(null)
const goalChartRef = ref(null)
const saleChartRef = ref(null)
const statusChartRef = ref(null)

let revenueChart, goalChart, saleChart, statusChart
let timer

function updateTime() {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', { hour12: false })
}

async function loadData() {
  try {
    const [sRes, rRes, gRes, stRes, topRes] = await Promise.all([
      dashboardSummary(), revenueTrend(), goalDistribution(), statusCount(), topSaleDishes(10)
    ])
    summary.value = sRes.data

    await nextTick()
    renderRevenueChart(rRes.data)
    renderGoalChart(gRes.data)
    renderSaleChart(topRes.data)
    renderStatusChart(stRes.data)
  } catch (e) {
    console.error(e)
  }
}

function renderRevenueChart(data) {
  revenueChart = echarts.init(revenueChartRef.value)
  const dates = data.map(d => d.date?.toString() || d.date)
  const revenues = data.map(d => Number(d.revenue))
  const orders = data.map(d => Number(d.order_count))

  revenueChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['营收', '订单数'], textStyle: { color: '#fff' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: { color: '#9aa9b8' }
    },
    yAxis: [
      {
        type: 'value',
        name: '营收(元)',
        axisLabel: { color: '#9aa9b8' },
        splitLine: { lineStyle: { color: '#2c3e50' } }
      },
      {
        type: 'value',
        name: '订单数',
        axisLabel: { color: '#9aa9b8' },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: '营收',
        type: 'line',
        smooth: true,
        data: revenues,
        itemStyle: { color: '#43cea2' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(67,206,162,0.5)' },
            { offset: 1, color: 'rgba(67,206,162,0.05)' }
          ])
        }
      },
      {
        name: '订单数',
        type: 'bar',
        yAxisIndex: 1,
        data: orders,
        itemStyle: { color: '#4facfe' }
      }
    ]
  })
}

function renderGoalChart(data) {
  goalChart = echarts.init(goalChartRef.value)
  const goalMap = { LOSE_WEIGHT: '减脂', KEEP: '维持健康', GAIN_MUSCLE: '增肌' }
  const colors = ['#43cea2', '#4facfe', '#ffa502']

  goalChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, textStyle: { color: '#fff' } },
    series: [{
      name: '健康目标',
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['50%', '45%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: '#1d2b3a',
        borderWidth: 2
      },
      label: { show: true, color: '#fff' },
      data: data.map((d, i) => ({
        name: goalMap[d.goal] || d.goal,
        value: Number(d.count),
        itemStyle: { color: colors[i % colors.length] }
      }))
    }]
  })
}

function renderSaleChart(data) {
  saleChart = echarts.init(saleChartRef.value)

  saleChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: data.map(d => d.name),
      axisLabel: { color: '#9aa9b8', rotate: 25 }
    },
    yAxis: {
      type: 'value',
      name: '销量',
      axisLabel: { color: '#9aa9b8' },
      splitLine: { lineStyle: { color: '#2c3e50' } }
    },
    series: [{
      type: 'bar',
      data: data.map(d => Number(d.sale_count)),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#43cea2' },
          { offset: 1, color: '#185a9d' }
        ]),
        borderRadius: [4, 4, 0, 0]
      }
    }]
  })
}

function renderStatusChart(data) {
  statusChart = echarts.init(statusChartRef.value)
  const statusMap = {
    PENDING: '待支付', PAID: '已支付', PREPARING: '制作中',
    DELIVERED: '配送中', COMPLETED: '已完成', CANCELLED: '已取消'
  }
  const statusColors = {
    PENDING: '#ffa502', PAID: '#4facfe', PREPARING: '#a8e063',
    DELIVERED: '#43cea2', COMPLETED: '#67c23a', CANCELLED: '#909399'
  }

  statusChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: data.map(d => statusMap[d.status] || d.status),
      axisLabel: { color: '#9aa9b8' }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#9aa9b8' },
      splitLine: { lineStyle: { color: '#2c3e50' } }
    },
    series: [{
      type: 'bar',
      data: data.map(d => ({
        value: Number(d.count),
        itemStyle: { color: statusColors[d.status] || '#43cea2', borderRadius: [4, 4, 0, 0] }
      }))
    }]
  })
}

function handleResize() {
  revenueChart?.resize()
  goalChart?.resize()
  saleChart?.resize()
  statusChart?.resize()
}

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 1000)
  loadData()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  clearInterval(timer)
  window.removeEventListener('resize', handleResize)
  revenueChart?.dispose()
  goalChart?.dispose()
  saleChart?.dispose()
  statusChart?.dispose()
})
</script>

<style scoped>
.dashboard-container {
  background: linear-gradient(135deg, #0c1929 0%, #1a2a4a 100%);
  min-height: calc(100vh - 120px);
  padding: 20px;
  border-radius: 12px;
}
.dashboard-title {
  color: #fff;
  text-align: center;
  padding: 10px 0 20px;
  font-size: 24px;
}
.subtitle {
  font-size: 14px;
  color: #9aa9b8;
  margin-left: 20px;
  font-weight: normal;
}
.stats-row {
  margin-bottom: 20px;
}
.stat-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  border-left: 4px solid #43cea2;
  backdrop-filter: blur(10px);
}
.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}
.stat-info {
  flex: 1;
}
.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #fff;
}
.stat-label {
  font-size: 13px;
  color: #9aa9b8;
}

.chart-row {
  margin-bottom: 20px;
}
.chart-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 16px;
  backdrop-filter: blur(10px);
}
.chart-title {
  color: #fff;
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 12px;
}
.chart-body {
  height: 320px;
}
</style>
