<template>
  <div>
    <el-card>
      <template #header><b>📋 我的订单</b></template>

      <el-tabs v-model="status" @tab-change="loadOrders">
        <el-tab-pane label="全部" name="" />
        <el-tab-pane label="待支付" name="PENDING" />
        <el-tab-pane label="已支付" name="PAID" />
        <el-tab-pane label="制作中" name="PREPARING" />
        <el-tab-pane label="配送中" name="DELIVERED" />
        <el-tab-pane label="已完成" name="COMPLETED" />
        <el-tab-pane label="已取消" name="CANCELLED" />
      </el-tabs>

      <el-table :data="orders" v-loading="loading" stripe>
        <el-table-column prop="orderNo" label="订单号" width="200" />
        <el-table-column label="金额" width="120">
          <template #default="{ row }">
            <span style="color:#f56c6c; font-weight:bold">¥{{ row.totalAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="下单时间" width="180" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination v-if="total > pageSize"
        style="margin-top: 16px; justify-content:flex-end; display:flex"
        background
        :current-page="page"
        :page-size="pageSize"
        :total="total"
        layout="prev, pager, next"
        @current-change="(p) => { page = p; loadOrders() }"
      />
    </el-card>

    <!-- 订单详情 -->
    <el-dialog v-model="detailVisible" title="订单详情" width="500px">
      <div v-if="detailData">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="订单号">{{ detailData.order.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="总金额">¥{{ detailData.order.totalAmount }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ statusText(detailData.order.status) }}</el-descriptions-item>
          <el-descriptions-item label="下单时间">{{ detailData.order.createTime }}</el-descriptions-item>
        </el-descriptions>
        <h4 style="margin:16px 0 8px">菜品明细</h4>
        <el-table :data="detailData.items" size="small">
          <el-table-column prop="dishName" label="菜品" />
          <el-table-column prop="price" label="单价" width="100" />
          <el-table-column prop="quantity" label="数量" width="80" />
          <el-table-column label="小计" width="100">
            <template #default="{ row }">¥{{ (row.price * row.quantity).toFixed(2) }}</template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { myOrders, orderDetail } from '../../api/order'

const orders = ref([])
const loading = ref(false)
const status = ref('')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const detailVisible = ref(false)
const detailData = ref(null)

function statusText(s) {
  const map = { PENDING: '待支付', PAID: '已支付', PREPARING: '制作中', DELIVERED: '配送中', COMPLETED: '已完成', CANCELLED: '已取消' }
  return map[s] || s
}
function statusTagType(s) {
  const map = { PENDING: 'warning', PAID: '', PREPARING: 'primary', DELIVERED: '', COMPLETED: 'success', CANCELLED: 'info' }
  return map[s] || ''
}

async function loadOrders() {
  loading.value = true
  try {
    const res = await myOrders({ page: page.value, size: pageSize.value, status: status.value })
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

onMounted(loadOrders)
</script>
