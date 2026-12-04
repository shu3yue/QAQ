<template>
  <el-card>
    <template #header>
      <div style="display:flex; justify-content:space-between; align-items:center">
        <b>📦 订单管理</b>
        <el-select v-model="status" placeholder="全部状态" style="width:160px" clearable @change="loadData">
          <el-option label="全部" value="" />
          <el-option label="待支付" value="PENDING" />
          <el-option label="已支付" value="PAID" />
          <el-option label="制作中" value="PREPARING" />
          <el-option label="配送中" value="DELIVERED" />
          <el-option label="已完成" value="COMPLETED" />
          <el-option label="已取消" value="CANCELLED" />
        </el-select>
      </div>
    </template>

    <el-table :data="orders" v-loading="loading" stripe>
      <el-table-column prop="orderNo" label="订单号" width="200" />
      <el-table-column prop="userId" label="用户ID" width="80" />
      <el-table-column label="金额" width="120">
        <template #default="{ row }">
          <b style="color:#f56c6c">¥{{ row.totalAmount }}</b>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="120">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.status)">{{ statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="address" label="地址" show-overflow-tooltip />
      <el-table-column prop="createTime" label="下单时间" width="180" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
          <el-select v-model="row.status" size="small" style="width:110px" @change="(s) => updateStatus(row, s)">
            <el-option v-for="opt in statusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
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

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="订单详情" width="600px">
      <div v-if="detailData">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="订单号" :span="2">{{ detailData.order.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="用户ID">{{ detailData.order.userId }}</el-descriptions-item>
          <el-descriptions-item label="总金额">¥{{ detailData.order.totalAmount }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ statusText(detailData.order.status) }}</el-descriptions-item>
          <el-descriptions-item label="下单时间">{{ detailData.order.createTime }}</el-descriptions-item>
          <el-descriptions-item label="地址" :span="2">{{ detailData.order.address || '-' }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">{{ detailData.order.remark || '-' }}</el-descriptions-item>
        </el-descriptions>

        <h4 style="margin:16px 0 8px">菜品明细</h4>
        <el-table :data="detailData.items" size="small" border>
          <el-table-column prop="dishName" label="菜品" />
          <el-table-column prop="price" label="单价" width="100" />
          <el-table-column prop="quantity" label="数量" width="80" />
          <el-table-column label="小计" width="100">
            <template #default="{ row }">¥{{ (row.price * row.quantity).toFixed(2) }}</template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { adminOrders, orderDetail, updateOrderStatus } from '../../api/order'

const orders = ref([])
const loading = ref(false)
const status = ref('')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const detailVisible = ref(false)
const detailData = ref(null)

const statusOptions = [
  { value: 'PENDING', label: '待支付' },
  { value: 'PAID', label: '已支付' },
  { value: 'PREPARING', label: '制作中' },
  { value: 'DELIVERED', label: '配送中' },
  { value: 'COMPLETED', label: '已完成' },
  { value: 'CANCELLED', label: '已取消' }
]

function statusText(s) {
  const map = { PENDING: '待支付', PAID: '已支付', PREPARING: '制作中', DELIVERED: '配送中', COMPLETED: '已完成', CANCELLED: '已取消' }
  return map[s] || s
}
function statusTagType(s) {
  const map = { PENDING: 'warning', PAID: '', PREPARING: 'primary', DELIVERED: 'success', COMPLETED: 'success', CANCELLED: 'info' }
  return map[s] || ''
}

async function loadData() {
  loading.value = true
  try {
    const res = await adminOrders({ page: page.value, size: pageSize.value, status: status.value })
    orders.value = res.data.records
    total.value = res.data.total
  } catch (e) {} finally {
    loading.value = false
  }
}

async function viewDetail(row) {
  const res = await orderDetail(row.id)
  detailData.value = res.data
  detailVisible.value = true
}

async function updateStatus(row, s) {
  try {
    await updateOrderStatus(row.id, s)
    ElMessage.success('状态更新成功')
  } catch (e) {
    row.status = row.status // 恢复原值
  }
}

onMounted(loadData)
</script>
