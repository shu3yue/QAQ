<template>
  <el-card>
    <template #header>
      <div style="display:flex; justify-content:space-between; align-items:center">
        <b>🥗 菜品管理</b>
        <div>
          <el-input v-model="keyword" placeholder="搜索菜品名" style="width:200px; margin-right:12px" clearable @clear="loadData" />
          <el-select v-model="category" placeholder="全部分类" style="width:150px; margin-right:12px" clearable @clear="loadData">
            <el-option v-for="c in ['主食','沙拉','汤品','饮品','小食']" :key="c" :label="c" :value="c" />
          </el-select>
          <el-button type="primary" @click="loadData" icon="Search">搜索</el-button>
          <el-button type="success" @click="openAddDialog" icon="Plus">新增菜品</el-button>
        </div>
      </div>
    </template>

    <el-table :data="dishes" v-loading="loading" stripe>
      <el-table-column prop="name" label="菜品名称" width="160" />
      <el-table-column prop="category" label="分类" width="80">
        <template #default="{ row }"><el-tag size="small">{{ row.category }}</el-tag></template>
      </el-table-column>
      <el-table-column prop="price" label="价格(元)" width="100">
        <template #default="{ row }"><b style="color:#f56c6c">¥{{ row.price }}</b></template>
      </el-table-column>
      <el-table-column prop="calories" label="热量" width="90" />
      <el-table-column prop="protein" label="蛋白质(g)" width="100" />
      <el-table-column prop="fat" label="脂肪(g)" width="90" />
      <el-table-column prop="carbohydrate" label="碳水(g)" width="90" />
      <el-table-column prop="fiber" label="纤维(g)" width="80" />
      <el-table-column prop="saleCount" label="销量" width="80" sortable />
      <el-table-column label="状态" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status" type="success" size="small">上架</el-tag>
          <el-tag v-else type="info" size="small">下架</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination style="margin-top:16px; justify-content:flex-end; display:flex; gap:8px"
      background
      :current-page="page"
      :page-size="pageSize"
      :total="total"
      :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next"
      @size-change="(s) => { pageSize = s; loadData() }"
      @current-change="(p) => { page = p; loadData() }"
    />

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑菜品' : '新增菜品'" width="640px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="96px">
        <el-form-item label="菜品名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.category" style="width:100%">
            <el-option v-for="c in ['主食','沙拉','汤品','饮品','小食']" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="2" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="价格(元)" prop="price">
              <el-input-number v-model="form.price" :min="0" :precision="2" :controls="false" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="热量(kcal)">
              <el-input-number v-model="form.calories" :min="0" :controls="false" style="width:100%" @change="autoNutrition" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="蛋白质(g)">
              <el-input-number v-model="form.protein" :min="0" :precision="1" :controls="false" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="脂肪(g)">
              <el-input-number v-model="form.fat" :min="0" :precision="1" :controls="false" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="碳水(g)">
              <el-input-number v-model="form.carbohydrate" :min="0" :precision="1" :controls="false" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="纤维(g)">
              <el-input-number v-model="form.fiber" :min="0" :precision="1" :controls="false" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-alert type="info" :closable="false" show-icon style="margin-bottom:14px"
          title="输入热量后会自动生成蛋白质、脂肪、碳水和纤维的参考值，也可以手动修改。" />
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="上架" inactive-text="下架" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { pageDishes, addDish, updateDish, deleteDish } from '../../api/dish'

const dishes = ref([])
const loading = ref(false)
const keyword = ref('')
const category = ref('')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const dialogVisible = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref()

const form = reactive({
  id: null, name: '', category: '主食', description: '', price: 0,
  calories: 0, protein: 0, fat: 0, carbohydrate: 0, fiber: 0, status: 1
})
const rules = {
  name: [{ required: true, message: '请输入菜品名称', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }]
}

async function loadData() {
  loading.value = true
  try {
    const res = await pageDishes({
      page: page.value, size: pageSize.value,
      keyword: keyword.value, category: category.value
    })
    dishes.value = res.data.records
    total.value = res.data.total
  } catch (e) {} finally {
    loading.value = false
  }
}

function resetForm() {
  Object.assign(form, {
    id: null, name: '', category: '主食', description: '', price: 0,
    calories: 0, protein: 0, fat: 0, carbohydrate: 0, fiber: 0, status: 1
  })
}

// 按热量自动生成蛋白质、脂肪、碳水、纤维的参考值（蛋白质15%、脂肪25%、碳水45%供能，纤维按热量1%估算）
function autoNutrition(cal) {
  const kcal = Number(cal) || 0
  form.protein = Math.round(kcal * 0.15 / 4 * 10) / 10
  form.fat = Math.round(kcal * 0.25 / 9 * 10) / 10
  form.carbohydrate = Math.round(kcal * 0.45 / 4 * 10) / 10
  form.fiber = Math.round(kcal * 0.01 * 10) / 10
}

function openAddDialog() {
  resetForm()
  isEdit.value = false
  dialogVisible.value = true
}

function openEditDialog(row) {
  Object.assign(form, row)
  isEdit.value = true
  dialogVisible.value = true
}

async function handleSave() {
  await formRef.value.validate()
  saving.value = true
  try {
    if (isEdit.value) {
      await updateDish(form)
      ElMessage.success('更新成功')
    } else {
      await addDish(form)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadData()
  } catch (e) {} finally {
    saving.value = false
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确认删除「${row.name}」？`, '提示', { type: 'warning' })
    await deleteDish(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (e) {}
}

onMounted(loadData)
</script>
