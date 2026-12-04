<template>
  <div>
    <!-- 顶部日期选择 + 总览 -->
    <el-row :gutter="20">
      <el-col :span="24">
        <el-card class="summary-card">
          <div class="summary-header">
            <div class="date-picker">
              <el-button-group>
                <el-button @click="changeDay(-1)"><el-icon><ArrowLeft /></el-icon></el-button>
                <el-date-picker
                  v-model="currentDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  :clearable="false"
                  style="width: 180px; margin: 0 12px"
                  @change="loadRecords"
                />
                <el-button @click="changeDay(1)"><el-icon><ArrowRight /></el-icon></el-button>
                <el-button type="primary" plain @click="goToday" style="margin-left:12px">今天</el-button>
              </el-button-group>
            </div>
            <el-button type="success" @click="showAddDialog = true">
              <el-icon><Plus /></el-icon> 添加记录
            </el-button>
          </div>

          <div class="calorie-ring">
            <div ref="ringRef" style="width: 160px; height: 160px;"></div>
            <div class="calorie-info">
              <div class="cal-main">
                <span class="cal-num">{{ summary.totalCalories || 0 }}</span>
                <span class="cal-unit">kcal</span>
              </div>
              <div class="cal-sub">目标 {{ summary.targetCalories || 2000 }} kcal</div>
              <div class="cal-remain" :class="{ warn: (summary.percent || 0) > 100 }">
                {{ (summary.percent || 0) > 100 ? '已超标!' : `还可摄入 ${Math.max(0, (summary.targetCalories||2000) - (summary.totalCalories||0))} kcal` }}
              </div>
            </div>
            <div class="nutrient-row">
              <div class="nutrient-item">
                <div class="nut-val">{{ summary.totalProtein || 0 }}g</div>
                <div class="nut-label">蛋白质</div>
              </div>
              <div class="nutrient-item">
                <div class="nut-val">{{ summary.totalFat || 0 }}g</div>
                <div class="nut-label">脂肪</div>
              </div>
              <div class="nutrient-item">
                <div class="nut-val">{{ summary.totalCarbohydrate || 0 }}g</div>
                <div class="nut-label">碳水</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 各餐次分组 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12" v-for="meal in mealList" :key="meal.key">
        <el-card shadow="hover" class="meal-card">
          <template #header>
            <div class="meal-header">
              <span class="meal-icon">{{ meal.icon }}</span>
              <b>{{ meal.label }}</b>
              <el-tag v-if="mealCal(meal.key)" size="small" type="warning" style="margin-left:auto">{{ mealCal(meal.key) }} kcal</el-tag>
            </div>
          </template>
          <div v-if="grouped[meal.key] && grouped[meal.key].length">
            <div v-for="r in grouped[meal.key]" :key="r.id" class="record-item">
              <div class="rec-name">{{ r.dishName }}</div>
              <div class="rec-detail">
                <span>{{ r.quantity }}份 · {{ r.calories }}kcal</span>
                <span class="rec-nut">蛋白{{ r.protein }}g 脂肪{{ r.fat }}g 碳水{{ r.carbohydrate }}g</span>
              </div>
              <el-button link type="danger" size="small" @click="deleteOne(r)">删除</el-button>
            </div>
          </div>
          <div v-else class="no-record">暂无记录</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 添加记录对话框 -->
    <el-dialog v-model="showAddDialog" title="添加饮食记录" width="480px">
      <el-form :model="addForm" label-width="80px">
        <el-form-item label="选择菜品">
          <el-select v-model="addForm.dishId" filterable placeholder="输入或选择菜品" style="width:100%">
            <el-option v-for="dish in dishList" :key="dish.id" :label="`${dish.name} (${dish.calories}kcal)`" :value="dish.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="餐次">
          <el-radio-group v-model="addForm.mealType">
            <el-radio-button value="BREAKFAST">早餐</el-radio-button>
            <el-radio-button value="LUNCH">午餐</el-radio-button>
            <el-radio-button value="DINNER">晚餐</el-radio-button>
            <el-radio-button value="SNACK">加餐</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="份数">
          <el-input-number v-model="addForm.quantity" :min="1" :max="10" />
          <span v-if="previewCal" style="margin-left:16px; color:#909399">预计摄入: {{ previewCal }} kcal</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="submitAdd" :loading="submitting">确认添加</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'
import { listRecords, addRecord, deleteRecord } from '../../api/record'
import { listDishes } from '../../api/dish'

const currentDate = ref(new Date().toISOString().slice(0, 10))
const grouped = reactive({ BREAKFAST: [], LUNCH: [], DINNER: [], SNACK: [] })
const summary = reactive({ totalCalories: 0, totalProtein: 0, totalFat: 0, totalCarbohydrate: 0, targetCalories: 2000, percent: 0 })

const showAddDialog = ref(false)
const submitting = ref(false)
const dishList = ref([])
const ringRef = ref(null)
let chart = null

const addForm = reactive({ dishId: null, mealType: 'LUNCH', quantity: 1 })

const mealList = [
  { key: 'BREAKFAST', label: '早餐', icon: '🌅' },
  { key: 'LUNCH', label: '午餐', icon: '☀️' },
  { key: 'DINNER', label: '晚餐', icon: '🌙' },
  { key: 'SNACK', label: '加餐', icon: '🍎' },
]

const previewCal = computed(() => {
  const d = dishList.value.find(x => x.id === addForm.dishId)
  return d ? d.calories * addForm.quantity : 0
})

function mealCal(key) {
  return grouped[key].reduce((s, r) => s + r.calories, 0)
}

function changeDay(delta) {
  const d = new Date(currentDate.value)
  d.setDate(d.getDate() + delta)
  currentDate.value = d.toISOString().slice(0, 10)
  loadRecords()
}
function goToday() {
  currentDate.value = new Date().toISOString().slice(0, 10)
  loadRecords()
}

async function loadRecords() {
  try {
    const res = await listRecords(currentDate.value)
    const data = res.data || {}
    const g = data.grouped || {}
    // 清空并回填
    Object.keys(grouped).forEach(k => grouped[k] = [])
    Object.keys(g).forEach(k => grouped[k] = g[k] || [])
    Object.assign(summary, data.summary || {})
    await nextTick()
    renderRing()
  } catch (e) {
    ElMessage.error('加载记录失败')
  }
}

function renderRing() {
  if (!ringRef.value) return
  if (!chart) chart = echarts.init(ringRef.value)
  const percent = Math.min(100, summary.percent || 0)
  chart.setOption({
    series: [{
      type: 'gauge',
      startAngle: 90,
      endAngle: -270,
      radius: '90%',
      progress: { show: true, width: 16, roundCap: true },
      pointer: { show: false },
      axisLine: { lineStyle: { width: 16, color: [[1, '#ebeef5']] } },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      detail: {
        valueAnimation: true,
        fontSize: 22,
        fontWeight: 'bold',
        color: percent > 100 ? '#f56c6c' : '#43cea2',
        formatter: `{value}%`
      },
      data: [{ value: percent }]
    }]
  })
}

async function loadDishes() {
  try {
    const res = await listDishes()
    dishList.value = res.data || []
  } catch (e) {}
}

async function submitAdd() {
  if (!addForm.dishId) { ElMessage.warning('请选择菜品'); return }
  submitting.value = true
  try {
    await addRecord({
      dishId: addForm.dishId,
      mealType: addForm.mealType,
      quantity: addForm.quantity,
      recordDate: currentDate.value
    })
    ElMessage.success('添加成功')
    showAddDialog.value = false
    addForm.dishId = null
    addForm.quantity = 1
    loadRecords()
  } catch (e) {
    ElMessage.error('添加失败')
  } finally {
    submitting.value = false
  }
}

async function deleteOne(r) {
  try {
    await ElMessageBox.confirm(`删除 ${r.dishName}？`, '提示', { type: 'warning' })
    await deleteRecord(r.id)
    ElMessage.success('已删除')
    loadRecords()
  } catch (e) {}
}

onMounted(() => {
  loadRecords()
  loadDishes()
  window.addEventListener('resize', () => chart && chart.resize())
})
</script>

<style scoped>
.summary-card {
  background: linear-gradient(135deg, #43cea2 0%, #185a9d 100%);
  border: none;
  color: #fff;
}
.summary-card :deep(.el-card__body) { padding: 24px; }
.summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.summary-header .el-button, .summary-header .el-button-group { background: rgba(255,255,255,0.95); color: #303133; border: none; }
.summary-header :deep(.el-date-editor) .el-input__wrapper { background: #fff; }

.calorie-ring {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}
.cal-info { flex: 1; min-width: 160px; }
.cal-main { display: flex; align-items: baseline; gap: 6px; }
.cal-num { font-size: 36px; font-weight: bold; }
.cal-unit { font-size: 14px; opacity: 0.9; }
.cal-sub { font-size: 13px; opacity: 0.8; margin-top: 4px; }
.cal-remain { font-size: 13px; margin-top: 6px; }
.cal-remain.warn { color: #ffcccc; }

.nutrient-row {
  display: flex;
  gap: 20px;
  background: rgba(255,255,255,0.15);
  border-radius: 12px;
  padding: 12px 20px;
}
.nutrient-item { text-align: center; }
.nut-val { font-weight: bold; font-size: 16px; }
.nut-label { font-size: 12px; opacity: 0.8; }

.meal-card { margin-bottom: 20px; }
.meal-header { display: flex; align-items: center; gap: 6px; }
.meal-icon { font-size: 18px; }

.record-item {
  padding: 10px 0;
  border-bottom: 1px dashed #ebeef5;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.record-item:last-child { border-bottom: none; }
.rec-name { font-weight: 500; }
.rec-detail { display: flex; gap: 8px; font-size: 12px; color: #909399; flex-wrap: wrap; }
.rec-nut { color: #c0c4cc; }

.no-record { text-align: center; color: #c0c4cc; padding: 24px 0; font-size: 13px; }
</style>
