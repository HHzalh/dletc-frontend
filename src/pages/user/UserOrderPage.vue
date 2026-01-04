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
        <!-- 订单头部 -->
        <div class="order-header">
          <div class="order-info">
            <span class="order-id">订单号：{{ order.orderId }}</span>
            <span class="order-time">{{ formatTime(order.createTime) }}</span>
            <!-- 待支付订单倒计时 -->
            <span
              v-if="order.orderStatus === 0 && countdownData[order.orderId || 0]"
              class="order-countdown"
            >
              <ClockCircleOutlined />
              <span
                :class="[
                  'countdown-text',
                  {
                    'countdown-warning':
                      countdownData[order.orderId || 0]?.isExpired ||
                      (countdownData[order.orderId || 0]?.remainingSeconds || 0) < 300,
                  },
                ]"
              >
                {{ countdownData[order.orderId || 0]?.formattedTime || '计算中...' }}
              </span>
            </span>
          </div>
          <div class="order-status">
            <a-tag v-if="order.orderStatus === 0" color="orange">待支付</a-tag>
            <a-tag v-else-if="order.orderStatus === 1" color="blue">待发货</a-tag>
            <a-tag v-else-if="order.orderStatus === 2" color="cyan">已发货</a-tag>
            <a-tag v-else-if="order.orderStatus === 3" color="green">已完成</a-tag>
            <a-tag v-else-if="order.orderStatus === 4" color="red">已取消</a-tag>
          </div>
        </div>

        <!-- 订单商品列表 -->
        <div v-if="order.orderItems && order.orderItems.length > 0" class="order-items">
          <div v-for="(item, index) in order.orderItems" :key="index" class="order-item">
            <div class="item-image">
              <a-image
                :alt="(item as any).productName || '商品图片'"
                :height="100"
                :preview="false"
                :src="(item as any).image || 'https://picsum.photos/100/100?random=' + index"
                :width="100"
                fallback="https://picsum.photos/100/100?random=1"
              />
            </div>
            <div class="item-info" @click="handleViewCommodity(item)">
              <div class="item-title">{{ (item as any).productName || '商品名称' }}</div>
              <div v-if="(item as any).spec" class="item-spec">规格：{{ (item as any).spec }}</div>
              <div class="item-meta">
                <span class="item-quantity">数量：{{ (item as any).quantity || 1 }}</span>
                <span class="item-price">
                  单价：￥{{ ((item as any).price || 0).toFixed(2) }}
                </span>
              </div>
            </div>
            <div class="item-total">
              <span class="total-label">小计</span>
              <span class="total-value">
                ￥{{ (((item as any).price || 0) * ((item as any).quantity || 1)).toFixed(2) }}
              </span>
            </div>
          </div>
        </div>
        <div v-else class="order-items-empty">
          <a-empty :image="false" description="暂无商品信息" />
        </div>

        <!-- 订单金额和操作 -->
        <div class="order-footer">
          <div class="order-total">
            <span class="total-label">订单总额：</span>
            <span class="total-amount">￥{{ order.payAmount?.toFixed(2) || '0.00' }}</span>
          </div>
          <div class="order-actions">
            <a-button type="link" @click="handleRepetition(order.orderId)">再来一单</a-button>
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

    <!-- 商品详情弹窗 -->
    <a-modal
      v-model:open="commodityDetailVisible"
      :footer="null"
      :z-index="2000"
      title="商品详情"
      width="900px"
    >
      <div v-if="commodityDetailData" class="commodity-detail">
        <div class="commodity-detail-header">
          <div class="commodity-detail-image">
            <a-image
              :alt="commodityDetailData.name || '商品图片'"
              :height="400"
              :preview="{ zIndex: 3000 }"
              :src="commodityDetailData.imageUrl || 'https://picsum.photos/400/400?random=1'"
              :width="400"
              fallback="https://picsum.photos/400/400?random=1"
            />
          </div>
          <div class="commodity-detail-info">
            <h2 class="commodity-detail-name">{{ commodityDetailData.name || '商品名称' }}</h2>
            <div class="commodity-detail-item">
              <span class="item-label">规格：</span>
              <span class="item-value">{{ commodityDetailData.commoditySpec || '-' }}</span>
            </div>
            <div class="commodity-detail-item">
              <span class="item-label">所属分类：</span>
              <span class="item-value">{{ commodityDetailData.categoryName || '-' }}</span>
            </div>
            <div class="commodity-detail-item">
              <span class="item-label">单价：</span>
              <span class="item-value price-value">
                <span class="price-symbol">￥</span>
                {{ commodityDetailData.price?.toFixed(2) || '0.00' }}
              </span>
            </div>
            <div class="commodity-detail-item">
              <span class="item-label">销量：</span>
              <span class="item-value">{{ commodityDetailData.sales || 0 }}</span>
            </div>
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 订单详情弹窗 -->
    <a-modal v-model:open="detailVisible" :footer="null" title="订单详情" width="900px">
      <div v-if="detailData" class="order-detail">
        <!-- 订单基本信息 -->
        <div class="detail-section">
          <h3 class="section-title">订单信息</h3>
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
              <span v-if="detailData.payType === 1" class="pay-type-item">
                <WechatOutlined class="pay-icon wechat-icon" />
                微信支付
              </span>
              <span v-else-if="detailData.payType === 2" class="pay-type-item">
                <AlipayOutlined class="pay-icon alipay-icon" />
                支付宝
              </span>
              <span v-else class="pay-type-item">
                <CloseCircleOutlined class="pay-icon unpaid-icon" />
                未支付
              </span>
            </a-descriptions-item>
            <a-descriptions-item v-if="detailData.userName" label="收货人">
              {{ detailData.userName }}
            </a-descriptions-item>
            <a-descriptions-item v-if="detailData.address" :span="2" label="收货地址">
              {{ detailData.address }}
            </a-descriptions-item>
            <a-descriptions-item v-if="detailData.remark" :span="2" label="备注">
              {{ detailData.remark }}
            </a-descriptions-item>
          </a-descriptions>
        </div>

        <!-- 订单商品详情 -->
        <div
          v-if="detailData.orderItems && detailData.orderItems.length > 0"
          class="detail-section"
        >
          <h3 class="section-title">商品明细</h3>
          <div class="detail-items">
            <div v-for="(item, index) in detailData.orderItems" :key="index" class="detail-item">
              <div class="detail-item-image">
                <a-image
                  :alt="(item as any).productName || '商品图片'"
                  :height="120"
                  :preview="true"
                  :src="(item as any).image || 'https://picsum.photos/120/120?random=' + index"
                  :width="120"
                  fallback="https://picsum.photos/120/120?random=1"
                />
              </div>
              <div class="detail-item-info" @click="handleViewCommodity(item)">
                <div class="detail-item-name">{{ (item as any).productName || '商品名称' }}</div>
                <div v-if="(item as any).spec" class="detail-item-spec">
                  规格：{{ (item as any).spec }}
                </div>
                <div class="detail-item-meta">
                  <span>数量：{{ (item as any).quantity || 1 }}</span>
                  <span>单价：￥{{ ((item as any).price || 0).toFixed(2) }}</span>
                </div>
              </div>
              <div class="detail-item-total">
                ￥{{ (((item as any).price || 0) * ((item as any).quantity || 1)).toFixed(2) }}
              </div>
            </div>
          </div>
        </div>

        <!-- 时间信息 -->
        <div class="detail-section">
          <h3 class="section-title">时间信息</h3>
          <a-descriptions :column="2" bordered>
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
            <a-descriptions-item v-if="detailData.refundTime" label="退款时间">
              {{ formatTime(detailData.refundTime) }}
            </a-descriptions-item>
          </a-descriptions>
        </div>
      </div>
    </a-modal>

    <!-- 购物车面板 -->
    <CartPanel v-model:visible="cartPanelVisible" @refresh="() => {}" />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import {
  AlipayOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  WechatOutlined,
} from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import { cancel, detail, page, repetition } from '@/api/userOrderController'
import { getById } from '@/api/commodityController'
import { useLoginUserStore } from '@/stores/loginUser'
import CartPanel from '@/components/CartPanel.vue'
import dayjs from 'dayjs'
import { useOrderCountdown } from '@/composables/useOrderCountdown'

const router = useRouter()
const loginUserStore = useLoginUserStore()

const loading = ref(false)
const data = ref<API.Order[]>([])
const total = ref(0)
const detailVisible = ref(false)
const detailData = ref<API.Order | null>(null)
const commodityDetailVisible = ref(false)
const commodityDetailData = ref<API.CommodityInfoVo | null>(null)
const currentOrderItem = ref<any>(null) // 当前订单项信息，用于获取数量
const cartPanelVisible = ref(false) // 购物车面板显示状态

// 订单倒计时管理
const countdownMap = new Map<number, ReturnType<typeof useOrderCountdown>>()
const countdownData = reactive<
  Record<
    number,
    {
      formattedTime: string
      isExpired: boolean
      remainingSeconds: number
    }
  >
>({})

// 搜索条件
const searchParams = reactive<API.OrderQueryRequest>({
  pageNum: 1,
  pageSize: 10,
})

// 格式化时间
const formatTime = (time?: string) => {
  if (!time) return '-'
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

// 初始化订单倒计时
const initOrderCountdowns = () => {
  // 清理已不存在的订单倒计时
  const currentOrderIds = new Set(
    data.value.map((order) => order.orderId).filter(Boolean) as number[],
  )
  countdownMap.forEach((countdown, orderId) => {
    if (!currentOrderIds.has(orderId)) {
      countdown.stop()
      countdownMap.delete(orderId)
      delete countdownData[orderId]
    }
  })

  // 为待支付订单创建倒计时
  data.value.forEach((order) => {
    if (order.orderId && order.orderStatus === 0 && order.createTime) {
      if (!countdownMap.has(order.orderId)) {
        const countdown = useOrderCountdown(order.createTime, 15)
        countdown.start()
        countdownMap.set(order.orderId, countdown)

        // 初始化响应式数据
        countdownData[order.orderId] = {
          formattedTime: countdown.formattedTime.value,
          isExpired: countdown.isExpired.value,
          remainingSeconds: countdown.remainingSeconds.value,
        }

        // 监听倒计时变化，更新响应式数据
        const updateTimer = setInterval(() => {
          if (countdownMap.has(order.orderId!)) {
            countdownData[order.orderId!] = {
              formattedTime: countdown.formattedTime.value,
              isExpired: countdown.isExpired.value,
              remainingSeconds: countdown.remainingSeconds.value,
            }

            // 如果倒计时结束，自动刷新订单
            if (countdown.isExpired.value) {
              clearInterval(updateTimer)
              // 延迟一下再刷新，给后端处理时间
              setTimeout(() => {
                fetchData()
              }, 2000)
            }
          } else {
            clearInterval(updateTimer)
          }
        }, 1000)
      } else {
        // 如果已存在，刷新倒计时
        const countdown = countdownMap.get(order.orderId)!
        countdown.refresh()
        countdownData[order.orderId] = {
          formattedTime: countdown.formattedTime.value,
          isExpired: countdown.isExpired.value,
          remainingSeconds: countdown.remainingSeconds.value,
        }
      }
    } else if (order.orderId && order.orderStatus !== 0) {
      // 如果不是待支付状态，清理倒计时
      const countdown = countdownMap.get(order.orderId)
      if (countdown) {
        countdown.stop()
        countdownMap.delete(order.orderId)
        delete countdownData[order.orderId]
      }
    }
  })
}

// 加载订单列表
const fetchData = async () => {
  loading.value = true
  try {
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
      // 初始化倒计时
      initOrderCountdowns()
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

// 再来一单
const handleRepetition = async (orderId: number | undefined) => {
  if (!orderId) return
  try {
    const res = await repetition({ orderId })
    if (res.data.code === 0) {
      // 检查是否有缺货商品
      if (res.data.data && res.data.data.length > 0) {
        message.warning('部分商品缺货，已添加到购物车但未包含缺货商品')
      } else {
        message.success('已添加到购物车')
      }
      // 打开购物车面板
      cartPanelVisible.value = true
    } else {
      message.error(res.data.message || '再来一单失败')
    }
  } catch (error) {
    message.error('再来一单失败')
  }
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
  // 将订单ID转换为字符串，避免大整数精度丢失
  const orderIdStr = String(orderId)
  router.push(`/user/payment?orderId=${orderIdStr}`)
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

// 查看商品详情
const handleViewCommodity = async (item: any) => {
  const productId = item.productId || item.id
  if (!productId) {
    message.warning('商品ID不存在')
    return
  }
  try {
    // 保存当前订单项信息，用于显示数量
    currentOrderItem.value = item

    const res = await getById({ id: productId })
    if (res.data.code === 0 && res.data.data) {
      commodityDetailData.value = res.data.data
      commodityDetailVisible.value = true
    } else {
      message.error('加载商品详情失败')
    }
  } catch (error) {
    message.error('加载商品详情失败')
  }
}

// 清理所有倒计时
const cleanupCountdowns = () => {
  countdownMap.forEach((countdown) => {
    countdown.stop()
  })
  countdownMap.clear()
  Object.keys(countdownData).forEach((key) => {
    delete countdownData[Number(key)]
  })
}

onMounted(async () => {
  try {
    await loginUserStore.fetchLoginUser()
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }

  if (!loginUserStore.loginUser.userId) {
    message.warning('请先登录')
    router.push('/user/login')
    return
  }

  await fetchData()
})

onUnmounted(() => {
  cleanupCountdowns()
})
</script>

<style scoped>
.user-order-page {
  width: 100%;
  padding: 24px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  background-size: 200% 200%;
  animation: gradientShift 15s ease infinite;
  min-height: calc(100vh - 64px);
}

@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.page-header {
  max-width: 1400px;
  margin: 0 auto 24px auto;
  padding-bottom: 16px;
  border-bottom: 2px solid rgba(255, 255, 255, 0.8);
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.search-section {
  max-width: 1400px;
  margin: 0 auto 16px auto;
  padding: 16px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.loading-container,
.empty-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.order-list {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.order-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f0f0f0;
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

.order-countdown {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 12px;
  padding: 4px 8px;
  background: rgba(255, 107, 157, 0.1);
  border-radius: 4px;
  font-size: 14px;
  color: #ff6b9d;
}

.countdown-text {
  font-weight: 600;
  font-family: 'Courier New', monospace;
}

.countdown-warning {
  color: #ff4d4f;
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

.order-items {
  margin-bottom: 20px;
}

.order-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  margin-bottom: 12px;
  background: #fafafa;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.order-item:hover {
  background: #f5f5f5;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.order-item:last-child {
  margin-bottom: 0;
}

.item-image {
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
  background: #f0f0f0;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
  cursor: pointer;
  transition: all 0.2s ease;
}

.item-info:hover {
  opacity: 0.8;
}

.item-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.2s ease;
}

.item-info:hover .item-title {
  color: #ff6b9d;
}

.item-spec {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.item-meta {
  display: flex;
  gap: 24px;
  font-size: 14px;
  color: #999;
}

.item-quantity,
.item-price {
  color: #666;
}

.item-total {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  min-width: 100px;
}

.total-label {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.total-value {
  font-size: 18px;
  font-weight: 600;
  color: #ff6b9d;
}

.order-items-empty {
  padding: 40px;
  text-align: center;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 2px solid #f0f0f0;
}

.order-total {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.total-label {
  font-size: 14px;
  color: #666;
}

.total-amount {
  font-size: 24px;
  font-weight: 600;
  color: #ff6b9d;
}

.order-actions {
  display: flex;
  gap: 12px;
}

.pagination-container {
  max-width: 1400px;
  margin: 24px auto 0 auto;
  display: flex;
  justify-content: center;
  padding: 20px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 8px;
}

/* 订单详情弹窗样式 */
.order-detail {
  padding: 20px 0;
}

.detail-section {
  margin-bottom: 32px;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #ff6b9d;
}

.detail-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
}

.detail-item-image {
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
  background: #f0f0f0;
}

.detail-item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.2s ease;
}

.detail-item-info:hover {
  opacity: 0.8;
}

.detail-item-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  transition: color 0.2s ease;
}

.detail-item-info:hover .detail-item-name {
  color: #ff6b9d;
}

.detail-item-spec {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.detail-item-meta {
  display: flex;
  gap: 24px;
  font-size: 14px;
  color: #999;
}

.detail-item-total {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  font-size: 18px;
  font-weight: 600;
  color: #ff6b9d;
  min-width: 100px;
  justify-content: flex-end;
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

  .order-item {
    flex-direction: column;
  }

  .item-total {
    align-self: flex-end;
  }

  .order-footer {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .order-actions {
    flex-direction: column;
  }

  .order-actions .ant-btn {
    width: 100%;
  }

  .detail-item {
    flex-direction: column;
  }

  .detail-item-total {
    align-self: flex-end;
  }
}

/* 支付方式图标样式 */
.pay-type-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.pay-icon {
  font-size: 16px;
}

.wechat-icon {
  color: #07c160;
}

.alipay-icon {
  color: #1677ff;
}

.unpaid-icon {
  color: #999;
}

/* 商品详情弹窗样式 */
.commodity-detail {
  padding: 20px 0;
}

.commodity-detail-header {
  display: flex;
  gap: 32px;
  margin-bottom: 24px;
  align-items: flex-start;
}

.commodity-detail-image {
  flex-shrink: 0;
  border-radius: 12px;
  overflow: hidden;
  background: #f0f0f0;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transition: transform 0.3s ease;
}

.commodity-detail-image:hover {
  transform: scale(1.02);
}

.commodity-detail-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px 0;
}

.commodity-detail-name {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
  line-height: 1.4;
  padding-bottom: 16px;
  border-bottom: 2px solid #f0f0f0;
}

.commodity-detail-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;
}

.commodity-detail-item:last-child {
  border-bottom: none;
}

.item-label {
  color: #666;
  font-weight: 500;
  min-width: 100px;
}

.item-value {
  color: #333;
  font-weight: 500;
  flex: 1;
}

.item-value.price-value {
  color: #ff6b9d;
  font-size: 24px;
  font-weight: 600;
}

.price-symbol {
  font-size: 18px;
  margin-right: 2px;
}

@media (max-width: 768px) {
  .commodity-detail-header {
    flex-direction: column;
  }

  .commodity-detail-image {
    width: 100%;
  }

  .commodity-detail-image :deep(.ant-image) {
    width: 100%;
  }

  .commodity-detail-image :deep(.ant-image-img) {
    width: 100%;
    height: auto;
  }
}
</style>
