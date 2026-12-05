<template>
  <el-card>
    <template #header><b>💪 我的健康档案</b></template>
    <el-form :model="form" :rules="rules" ref="formRef" label-width="120px" class="health-form">
      <div class="health-form-grid">
        <el-form-item label="性别">
          <el-radio-group v-model="form.gender">
            <el-radio value="男">男</el-radio>
            <el-radio value="女">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="年龄">
          <el-input-number v-model="form.age" :min="1" :max="120" />
        </el-form-item>
        <el-form-item label="身高(cm)" prop="height">
          <el-input-number v-model="form.height" :min="50" :max="250" :precision="1" />
        </el-form-item>
        <el-form-item label="体重(kg)" prop="weight">
          <el-input-number v-model="form.weight" :min="20" :max="300" :precision="1" />
        </el-form-item>
        <el-form-item label="目标体重(kg)">
          <el-input-number v-model="form.targetWeight" :min="20" :max="300" :precision="1" />
        </el-form-item>
        <el-form-item label="活动量">
          <el-select v-model="form.activityLevel">
            <el-option label="低（久坐办公室）" value="LOW" />
            <el-option label="中（适量运动）" value="MODERATE" />
            <el-option label="高（经常锻炼）" value="HIGH" />
          </el-select>
        </el-form-item>
        <el-form-item label="饮食目标">
          <el-select v-model="form.dietGoal">
            <el-option label="减脂" value="LOSE_WEIGHT" />
            <el-option label="维持健康" value="KEEP" />
            <el-option label="增肌" value="GAIN_MUSCLE" />
          </el-select>
        </el-form-item>
      </div>

      <el-form-item class="form-actions">
        <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- BMI 展示 -->
    <el-divider />
    <div v-if="bmiResult" class="bmi-section">
      <h3>BMI 计算结果</h3>
      <div class="bmi-result">
        <div class="bmi-num">{{ bmiResult.bmi }}</div>
        <el-tag :type="bmiTagType" size="large">{{ bmiResult.level }}</el-tag>
      </div>
      <div class="bmi-bar">
        <div class="bar-segment underweight">偏瘦</div>
        <div class="bar-segment normal">正常</div>
        <div class="bar-segment overweight">偏胖</div>
        <div class="bar-segment obese">肥胖</div>
      </div>
      <div class="bmi-range">
        <span>15</span><span>18.5</span><span>24</span><span>28</span><span>40</span>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getHealthProfile, saveHealthProfile } from '../../api/health'

const form = reactive({
  gender: '男',
  age: 25,
  height: 170,
  weight: 65,
  targetWeight: 60,
  activityLevel: 'MODERATE',
  dietGoal: 'KEEP'
})

const rules = {
  height: [{ required: true, message: '请输入身高', trigger: 'blur' }],
  weight: [{ required: true, message: '请输入体重', trigger: 'blur' }]
}

const formRef = ref()
const saving = ref(false)
const bmiResult = ref(null)

const bmiTagType = computed(() => {
  if (!bmiResult.value) return ''
  const level = bmiResult.value.level
  if (level === '正常') return 'success'
  if (level === '偏瘦') return 'info'
  if (level === '偏胖') return 'warning'
  return 'danger'
})

function calcBmiLocal() {
  if (!form.height || !form.weight) return
  const h = form.height / 100
  const bmi = (form.weight / (h * h)).toFixed(2)
  let level = '正常'
  const b = Number(bmi)
  if (b < 18.5) level = '偏瘦'
  else if (b < 24) level = '正常'
  else if (b < 28) level = '偏胖'
  else level = '肥胖'
  bmiResult.value = { bmi, level }
}

async function loadData() {
  try {
    const res = await getHealthProfile()
    if (res.data) {
      Object.assign(form, {
        gender: res.data.gender || '男',
        age: res.data.age,
        height: res.data.height,
        weight: res.data.weight,
        targetWeight: res.data.targetWeight,
        activityLevel: res.data.activityLevel,
        dietGoal: res.data.dietGoal
      })
      calcBmiLocal()
    }
  } catch (e) {}
}

async function handleSave() {
  await formRef.value.validate()
  saving.value = true
  try {
    await saveHealthProfile(form)
    ElMessage.success('保存成功！')
    calcBmiLocal()
  } catch (e) {} finally {
    saving.value = false
  }
}

function handleReset() {
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.health-form {
  max-width: 960px;
  margin: 0 auto;
}
.health-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 48px;
}
.health-form-grid :deep(.el-input-number),
.health-form-grid :deep(.el-select) {
  width: 100%;
}
.form-actions :deep(.el-form-item__content) {
  justify-content: center;
  margin-left: 0 !important;
}
@media (max-width: 768px) {
  .health-form-grid {
    grid-template-columns: 1fr;
  }
}
.bmi-section {
  text-align: center;
  padding: 20px;
}
.bmi-result {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin: 20px 0;
}
.bmi-num {
  font-size: 64px;
  font-weight: bold;
  color: #43cea2;
}
.bmi-bar {
  display: flex;
  height: 24px;
  border-radius: 12px;
  overflow: hidden;
  max-width: 500px;
  margin: 0 auto 8px;
}
.bar-segment {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
}
.underweight { background: #909399; }
.normal { background: #67c23a; flex: 2; }
.overweight { background: #e6a23c; flex: 1.2; }
.obese { background: #f56c6c; }
.bmi-range {
  max-width: 500px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}
</style>
