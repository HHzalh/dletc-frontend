<template>
  <div class="user-order-page">
    <div class="page-header">
      <h2 class="page-title">我的订单</h2>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <a-form :model="searchParams" layout="inline" @finish="doSearch">
        <a-form-item label="订单状态">
          <a-select
            v-model:value="searchParams.orderStatus"
            allow-clear
            placeholder="全部状态"
            style="width: 150px"
          >
            <a-select-option :value="0">待支付</a-select-option>
            <a-select-option :value="1">待发货</a-select-option>
            <a-select-option :value="2">已发货</a-select-option>
            <a-select-option :value="3">已完成</a-select-option>
            <a-select-option :value="4">已取消</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item>
          <a-button html-type="submit" type="primary">搜索</a-button>
          <a-button style="margin-left: 8px" @click="resetSearch">重置</a-button>
        </a-form-item>
      </a-form>
    </div>

    <a-divider />

    <!-- 订单列表 -->
    <div v-if="loading" class="loading-container">
      <a-spin size="large" />
    </div>

    <div v-else-if="data.length === 0" class="empty-container">
      <a-empty description="暂无订单" />
    </div>

    <div v-else class="order-list">
      <div v-for="order in data" :key="order.orderId" class="order-card">
        <div class="order-header">
          <div class="order-info">
            <span class="order-id">订单号：{{ order.orderId }}</span>
            <span class="order-time">{{ formatTime(order.createTime) }}</span>
          </div>
          <div class="order-status">
            <a-tag v-if="order.orderStatus === 0" color="orange">待支付</a-tag>
            <a-tag v-else-if="order.orderStatus === 1" color="blue">待发货</a-tag>
            <a-tag v-else-if="order.orderStatus === 2" color="cyan">已发货</a-tag>
            <a-tag v-else-if="order.orderStatus === 3" color="green">已完成</a-tag>
            <a-tag v-else-if="order.orderStatus === 4" color="red">已取消</a-tag>
          </div>
        </div>

        <div class="order-content">
          <div class="order-amount">
            <span class="amount-label">订单金额：</span>
            <span class="amount-value">￥{{ order.payAmount?.toFixed(2) || '0.00' }}</span>
          </div>
          <div v-if="order.address" class="order-address">
            <span class="address-label">收货地址：</span>
            <span class="address-value">{{ order.address }}</span>
          </div>
          <div v-if="order.remark" class="order-remark">
            <span class="remark-label">备注：</span>
            <span class="remark-value">{{ order.remark }}</span>
          </div>
        </div>

        <div class="order-actions">
          <a-button type="link" @click="handleViewDetail(order.orderId)">查看详情</a-button>
          <a-button
            v-if="order.orderStatus === 0"
            type="primary"
            @click="handlePayment(order.orderId)"
          >
            去支付
          </a-button>
          <a-button
            v-if="order.orderStatus === 0 || order.orderStatus === 1"
            danger
            @click="handleCancelOrder(order.orderId)"
          >
            取消订单
          </a-button>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div v-if="data.length > 0" class="pagination-container">
      <a-pagination
        v-model:current="searchParams.pageNum"
        v-model:page-size="searchParams.pageSize"
        :show-size-changer="true"
        :show-total="(total) => `共 ${total} 条`"
        :total="total"
        @change="handlePageChange"
        @show-size-change="handlePageChange"
      />
    </div>

    <!-- 订单详情弹窗 -->
    <a-modal v-model:open="detailVisible" :footer="null" title="订单详情" width="800px">
      <div v-if="detailData" class="order-detail">
        <a-descriptions :column="2" bordered>
          <a-descriptions-item label="订单号">{{ detailData.orderId }}</a-descriptions-item>
          <a-descriptions-item label="订单状态">
            <a-tag v-if="detailData.orderStatus === 0" color="orange">待支付</a-tag>
            <a-tag v-else-if="detailData.orderStatus === 1" color="blue">待发货</a-tag>
            <a-tag v-else-if="detailData.orderStatus === 2" color="cyan">已发货</a-tag>
            <a-tag v-else-if="detailData.orderStatus === 3" color="green">已完成</a-tag>
            <a-tag v-else-if="detailData.orderStatus === 4" color="red">已取消</a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="订单金额">
            ￥{{ detailData.payAmount?.toFixed(2) || '0.00' }}
          </a-descriptions-item>
          <a-descriptions-item label="支付方式">
            <span v-if="detailData.payType === 1">微信支付</span>
            <span v-else-if="detailData.payType === 2">支付宝</span>
            <span v-else>-</span>
          </a-descriptions-item>
          <a-descriptions-item v-if="detailData.address" :span="2" label="收货地址">
            {{ detailData.address }}
          </a-descriptions-item>
          <a-descriptions-item v-if="detailData.remark" :span="2" label="备注">
            {{ detailData.remark }}
          </a-descriptions-item>
          <a-descriptions-item label="创建时间">
            {{ formatTime(detailData.createTime) }}
          </a-descriptions-item>
          <a-descriptions-item v-if="detailData.payTime" label="支付时间">
            {{ formatTime(detailData.payTime) }}
          </a-descriptions-item>
          <a-descriptions-item v-if="detailData.deliveryTime" label="发货时间">
            {{ formatTime(detailData.deliveryTime) }}
          </a-descriptions-item>
          <a-descriptions-item v-if="detailData.completeTime" label="完成时间">
            {{ formatTime(detailData.completeTime) }}
          </a-descriptions-item>
        </a-descriptions>
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import { cancel, detail, page } from '@/api/userOrderController'
import { useLoginUserStore } from '@/stores/loginUser'
import dayjs from 'dayjs'

const router = useRouter()
const loginUserStore = useLoginUserStore()

const loading = ref(false)
const data = ref<API.Order[]>([])
const total = ref(0)
const detailVisible = ref(false)
const detailData = ref<API.Order | null>(null)

// 搜索条件
const searchParams = reactive<API.OrderQueryRequest>({
  pageNum: 1,
  pageSize: 10,
  userId: loginUserStore.loginUser.userId, // 只查询当前用户的订单
})

// 格式化时间
const formatTime = (time?: string) => {
  if (!time) return '-'
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

// 加载订单列表
const fetchData = async () => {
  loading.value = true
  try {
    // 确保只查询当前用户的订单
    const requestParams: API.OrderQueryRequest = {
      pageNum: searchParams.pageNum ?? 1,
      pageSize: searchParams.pageSize ?? 10,
      userId: loginUserStore.loginUser.userId,
    }

    if (searchParams.orderStatus !== undefined && searchParams.orderStatus !== null) {
      requestParams.orderStatus = searchParams.orderStatus
    }

    const res = await page(requestParams)
    if (res.data.code === 0 && res.data.data) {
      data.value = res.data.data.records ?? []
      total.value = res.data.data.total ?? 0
    } else {
      message.error('加载订单列表失败，' + (res.data.message || '未知错误'))
    }
  } catch (error) {
    message.error('加载订单列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const doSearch = () => {
  searchParams.pageNum = 1
  fetchData()
}

// 重置搜索
const resetSearch = () => {
  searchParams.orderStatus = undefined
  searchParams.pageNum = 1
  fetchData()
}

// 分页变化
const handlePageChange = () => {
  fetchData()
}

// 查看详情
const handleViewDetail = async (orderId: number | undefined) => {
  if (!orderId) return
  try {
    const res = await detail({ id: orderId })
    if (res.data.code === 0 && res.data.data) {
      detailData.value = res.data.data
      detailVisible.value = true
    } else {
      message.error('加载订单详情失败')
    }
  } catch (error) {
    message.error('加载订单详情失败')
  }
}

// 去支付
const handlePayment = (orderId: number | undefined) => {
  if (!orderId) return
  router.push(`/user/payment?orderId=${orderId}`)
}

// 取消订单
const handleCancelOrder = async (orderId: number | undefined) => {
  if (!orderId) return
  try {
    const res = await cancel({ orderId })
    if (res.data.code === 0) {
      message.success('订单已取消')
      await fetchData()
    } else {
      message.error(res.data.message || '取消订单失败')
    }
  } catch (error) {
    message.error('取消订单失败')
  }
}

onMounted(() => {
  // 确保用户已登录
  if (!loginUserStore.loginUser.userId) {
    message.warning('请先登录')
    router.push('/user/login')
    return
  }
  fetchData()
})
</script>

<style scoped>
.user-order-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  background: #fff;
  min-height: calc(100vh - 64px);
}

.page-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f0f0f0;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.search-section {
  margin-bottom: 16px;
}

.loading-container,
.empty-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  background: #fff;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 20px;
  transition: all 0.3s ease;
}

.order-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-color: #ff6b9d;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.order-info {
  display: flex;
  gap: 16px;
  align-items: center;
}

.order-id {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.order-time {
  font-size: 14px;
  color: #999;
}

.order-content {
  margin-bottom: 16px;
}

.order-amount,
.order-address,
.order-remark {
  margin-bottom: 8px;
  font-size: 14px;
}

.order-amount:last-child,
.order-address:last-child,
.order-remark:last-child {
  margin-bottom: 0;
}

.amount-label,
.address-label,
.remark-label {
  color: #666;
}

.amount-value {
  font-size: 18px;
  font-weight: 600;
  color: #ff6b9d;
}

.address-value,
.remark-value {
  color: #333;
}

.order-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.pagination-container {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

.order-detail {
  padding: 20px 0;
}

@media (max-width: 768px) {
  .user-order-page {
    padding: 16px;
  }

  .order-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .order-actions {
    flex-direction: column;
  }

  .order-actions .ant-btn {
    width: 100%;
  }
}
</style>
