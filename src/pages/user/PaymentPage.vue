<template>
  <div class="payment-page">
    <div class="payment-container">
      <div class="payment-header">
        <h2 class="payment-title">订单支付</h2>
        <a-button type="text" @click="handleClose">
          <template #icon>
            <CloseOutlined />
          </template>
        </a-button>
      </div>

      <div v-if="loading" class="payment-loading">
        <a-spin size="large" />
      </div>

      <div v-else-if="orderInfo" class="payment-content">
        <!-- 订单信息 -->
        <div class="order-info-section">
          <h3 class="section-title">订单信息</h3>
          <div class="order-details">
            <div class="detail-row">
              <span class="detail-label">订单号：</span>
              <span class="detail-value">{{ orderInfo.orderId }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">订单金额：</span>
              <span class="detail-value amount"
                >￥{{ orderInfo.payAmount?.toFixed(2) || '0.00' }}</span
              >
            </div>
            <div class="detail-row">
              <span class="detail-label">订单状态：</span>
              <span class="detail-value">
                <a-tag v-if="orderInfo.orderStatus === 0" color="orange">待支付</a-tag>
                <a-tag v-else-if="orderInfo.orderStatus === 1" color="blue">已支付</a-tag>
                <a-tag v-else-if="orderInfo.orderStatus === 2" color="green">已发货</a-tag>
                <a-tag v-else-if="orderInfo.orderStatus === 3" color="purple">已完成</a-tag>
                <a-tag v-else-if="orderInfo.orderStatus === 4" color="red">已取消</a-tag>
                <a-tag v-else color="default">未知</a-tag>
              </span>
            </div>
            <!-- 支付倒计时 -->
            <div v-if="orderInfo.orderStatus === 0" class="detail-row countdown-row">
              <span class="detail-label">支付倒计时：</span>
              <span class="detail-value">
                <span
                  :class="[
                    'countdown-display',
                    {
                      'countdown-expired': countdown?.isExpired,
                      'countdown-warning':
                        countdown && !countdown.isExpired && countdown.remainingSeconds < 300,
                    },
                  ]"
                >
                  <ClockCircleOutlined />
                  <span class="countdown-text">{{ countdown?.formattedTime || '计算中...' }}</span>
                </span>
                <span v-if="countdown?.isExpired" class="countdown-expired-tip">
                  （订单已自动取消，请返回重新下单）
                </span>
              </span>
            </div>
            <div v-if="orderInfo.address" class="detail-row">
              <span class="detail-label">收货地址：</span>
              <span class="detail-value">{{ orderInfo.address }}</span>
            </div>
            <div v-if="orderInfo.payTime" class="detail-row">
              <span class="detail-label">支付时间：</span>
              <span class="detail-value">{{ orderInfo.payTime }}</span>
            </div>
          </div>
        </div>

        <!-- 支付方式选择 -->
        <div class="payment-methods-section">
          <h3 class="section-title">选择支付方式</h3>
          <div class="payment-methods">
            <div
              :class="['payment-method', { active: selectedPayType === 1 }]"
              @click="selectedPayType = 1"
            >
              <div class="method-icon wechat">
                <WechatOutlined />
              </div>
              <div class="method-info">
                <div class="method-name">微信支付</div>
                <div class="method-desc">安全便捷的支付方式</div>
              </div>
              <div class="method-radio">
                <a-radio :checked="selectedPayType === 1" />
              </div>
            </div>

            <div
              :class="['payment-method', { active: selectedPayType === 2 }]"
              @click="selectedPayType = 2"
            >
              <div class="method-icon alipay">
                <AlipayOutlined />
              </div>
              <div class="method-info">
                <div class="method-name">支付宝</div>
                <div class="method-desc">快速安全的支付方式</div>
              </div>
              <div class="method-radio">
                <a-radio :checked="selectedPayType === 2" />
              </div>
            </div>
          </div>
        </div>

        <!-- 支付按钮 -->
        <div class="payment-actions">
          <a-button class="cancel-btn" size="large" @click="handleCancel">取消订单</a-button>
          <a-button
            :disabled="
              !selectedPayType ||
              paying ||
              (orderInfo?.orderStatus !== 0 && orderInfo?.orderStatus !== undefined) ||
              countdown?.isExpired
            "
            :loading="paying"
            class="pay-btn"
            size="large"
            type="primary"
            @click="handlePayment"
          >
            {{
              paying
                ? '支付中...'
                : countdown?.isExpired
                  ? '订单已过期'
                  : orderInfo?.orderStatus === 0
                    ? '确认支付'
                    : orderInfo?.orderStatus === 1
                      ? '已支付'
                      : '确认支付'
            }}
          </a-button>
        </div>
      </div>

      <div v-else class="payment-error">
        <a-result status="error" sub-title="请稍后重试" title="订单加载失败">
          <template #extra>
            <a-button type="primary" @click="$router.push('/')">返回首页</a-button>
          </template>
        </a-result>
      </div>
    </div>

    <!-- 支付成功弹窗 -->
    <a-modal
      v-model:open="paymentSuccessVisible"
      :closable="false"
      :footer="null"
      :mask-closable="false"
      centered
      width="400px"
    >
      <div class="payment-success-modal">
        <div class="success-icon">
          <CheckCircleOutlined />
        </div>
        <h3 class="success-title">支付成功！</h3>
        <p class="success-desc">您的订单已成功支付，我们会尽快为您安排发货</p>
        <a-button class="success-btn" size="large" type="primary" @click="handleSuccessConfirm">
          确定
        </a-button>
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import {
  AlipayOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  WechatOutlined,
} from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import { cancel, detail, payment } from '@/api/userOrderController'
import { useOrderCountdown } from '@/composables/useOrderCountdown'
import { useLoginUserStore } from '@/stores/loginUser'

const router = useRouter()
const loginUserStore = useLoginUserStore()

const loading = ref(false)
const paying = ref(false)
const orderInfo = ref<API.Order | null>(null)
const selectedPayType = ref<number>(1) // 1-微信支付, 2-支付宝
const paymentSuccessVisible = ref(false)
const countdown = ref<ReturnType<typeof useOrderCountdown> | null>(null)

// 获取订单ID（从路由参数或query中获取）
// 注意：保持为字符串类型，避免大整数精度丢失
const orderId = computed(() => {
  const currentRoute = router.currentRoute.value
  const id = currentRoute.params.orderId || currentRoute.query.orderId
  return id ? String(id) : null
})

// 初始化倒计时
const initCountdown = () => {
  // 清理旧的倒计时
  if (countdown.value) {
    countdown.value.stop()
    countdown.value = null
  }

  // 如果是待支付订单，创建倒计时
  if (orderInfo.value?.orderStatus === 0 && orderInfo.value?.createTime) {
    countdown.value = useOrderCountdown(orderInfo.value.createTime, 15)
    countdown.value.start()

    // 监听倒计时结束
    const checkExpired = setInterval(() => {
      if (countdown.value?.isExpired.value) {
        clearInterval(checkExpired)
        // 倒计时结束，刷新订单信息
        setTimeout(() => {
          loadOrderInfo()
          message.warning('订单支付时间已过期，订单已自动取消')
        }, 2000)
      }
    }, 1000)

    // 清理检查定时器
    setTimeout(
      () => {
        clearInterval(checkExpired)
      },
      20 * 60 * 1000,
    ) // 20分钟后清理
  }
}

// 加载订单信息
const loadOrderInfo = async () => {
  if (!orderId.value) {
    message.error('订单ID不存在')
    router.push('/')
    return
  }

  loading.value = true
  try {
    // 直接使用字符串订单ID，避免大整数精度丢失
    // HTTP请求中URL路径参数会自动处理字符串
    const res = await detail({ id: orderId.value as any })
    if (res.data.code === 0 && res.data.data) {
      orderInfo.value = res.data.data
      // 初始化倒计时
      initCountdown()
    } else {
      message.error(res.data.message || '加载订单信息失败')
    }
  } catch (error) {
    message.error('加载订单信息失败')
  } finally {
    loading.value = false
  }
}

// 监听订单状态变化，更新倒计时
watch(
  () => orderInfo.value?.orderStatus,
  (newStatus) => {
    // 如果订单不再是待支付状态，清理倒计时
    if (newStatus !== 0 && countdown.value) {
      countdown.value.stop()
      countdown.value = null
    }
  },
)

// 处理支付
const handlePayment = async () => {
  if (!orderId.value || !selectedPayType.value) {
    message.warning('请选择支付方式')
    return
  }

  paying.value = true
  try {
    // 直接使用字符串订单ID，避免大整数精度丢失
    // HTTP请求中查询参数会自动处理字符串
    const res = await payment({
      orderId: orderId.value as any,
      payType: selectedPayType.value,
    })
    if (res.data.code === 0) {
      // 支付成功后，重新加载订单信息以获取更新后的订单状态
      await loadOrderInfo()
      // 显示支付成功弹窗
      paymentSuccessVisible.value = true
    } else {
      message.error(res.data.message || '支付失败')
    }
  } catch (error) {
    message.error('支付失败')
  } finally {
    paying.value = false
  }
}

// 关闭页面（不取消订单）
const handleClose = () => {
  // 返回上一页，如果没有上一页则返回首页
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

// 取消订单
const handleCancel = async () => {
  if (!orderId.value) {
    router.push('/')
    return
  }

  try {
    // 直接使用字符串订单ID，避免大整数精度丢失
    // HTTP请求中查询参数会自动处理字符串
    const res = await cancel({ orderId: orderId.value as any })
    if (res.data.code === 0) {
      message.success('订单已取消')
      router.push('/')
    } else {
      message.error(res.data.message || '取消订单失败')
    }
  } catch (error) {
    message.error('取消订单失败')
  }
}

// 支付成功确认
const handleSuccessConfirm = () => {
  paymentSuccessVisible.value = false
  router.push('/')
}

onMounted(async () => {
  // 检查登录状态
  try {
    await loginUserStore.fetchLoginUser()
    // 如果未登录，跳转到登录页面
    if (!loginUserStore.loginUser || !loginUserStore.loginUser.userId) {
      message.warning('请先登录')
      const redirect = encodeURIComponent(router.currentRoute.value.fullPath)
      router.push(`/user/login?redirect=${redirect}`)
      return
    }
  } catch (error) {
    // 获取登录用户失败，说明未登录
    message.warning('请先登录')
    const redirect = encodeURIComponent(router.currentRoute.value.fullPath)
    router.push(`/user/login?redirect=${redirect}`)
    return
  }

  // 已登录，加载订单信息
  await loadOrderInfo()
})

onUnmounted(() => {
  if (countdown.value) {
    countdown.value.stop()
  }
})
</script>

<style scoped>
.payment-page {
  min-height: calc(100vh - 64px);
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 40px 20px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.payment-container {
  width: 100%;
  max-width: 800px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.payment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.8);
}

.payment-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.payment-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.payment-error {
  padding: 40px;
}

.payment-content {
  padding: 32px;
}

.order-info-section,
.payment-methods-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 2px solid #f0f0f0;
}

.order-details {
  background: rgba(255, 255, 255, 0.6);
  border-radius: 8px;
  padding: 20px;
}

.detail-row {
  display: flex;
  margin-bottom: 12px;
  font-size: 16px;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.detail-label {
  color: #666;
  width: 100px;
  flex-shrink: 0;
}

.detail-value {
  color: #333;
  font-weight: 500;
}

.detail-value.amount {
  font-size: 20px;
  font-weight: 600;
  color: #ff6b9d;
}

.countdown-row {
  margin-bottom: 16px;
}

.countdown-display {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: rgba(255, 107, 157, 0.1);
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  color: #ff6b9d;
}

.countdown-text {
  font-family: 'Courier New', monospace;
  letter-spacing: 1px;
}

.countdown-warning {
  color: #ff4d4f;
  background: rgba(255, 77, 79, 0.1);
  animation: pulse 1s ease-in-out infinite;
}

.countdown-expired {
  color: #999;
  background: rgba(0, 0, 0, 0.05);
}

.countdown-expired-tip {
  margin-left: 8px;
  font-size: 14px;
  color: #ff4d4f;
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

.payment-methods {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.payment-method {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.6);
  border: 2px solid transparent;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.payment-method:hover {
  background: rgba(255, 255, 255, 0.9);
  border-color: #ff6b9d;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 157, 0.2);
}

.payment-method.active {
  background: rgba(255, 107, 157, 0.1);
  border-color: #ff6b9d;
}

.method-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #fff;
  flex-shrink: 0;
}

.method-icon.wechat {
  background: linear-gradient(135deg, #07c160 0%, #06ad56 100%);
}

.method-icon.alipay {
  background: linear-gradient(135deg, #1677ff 0%, #0958d9 100%);
}

.method-info {
  flex: 1;
}

.method-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.method-desc {
  font-size: 14px;
  color: #999;
}

.method-radio {
  flex-shrink: 0;
}

.payment-actions {
  display: flex;
  gap: 16px;
  margin-top: 32px;
  padding-top: 32px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
}

.cancel-btn {
  flex: 1;
  height: 48px;
  font-size: 16px;
}

.pay-btn {
  flex: 2;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #ff6b9d 0%, #ff8fab 100%);
  border: none;
}

.pay-btn:hover {
  background: linear-gradient(135deg, #ff8fab 0%, #ff6b9d 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 157, 0.4);
}

.payment-success-modal {
  text-align: center;
  padding: 20px;
}

.success-icon {
  font-size: 64px;
  color: #52c41a;
  margin-bottom: 20px;
}

.success-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
}

.success-desc {
  font-size: 16px;
  color: #666;
  margin: 0 0 24px 0;
  line-height: 1.6;
}

.success-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #ff6b9d 0%, #ff8fab 100%);
  border: none;
}

.success-btn:hover {
  background: linear-gradient(135deg, #ff8fab 0%, #ff6b9d 100%);
}

@media (max-width: 768px) {
  .payment-page {
    padding: 20px 10px;
  }

  .payment-content {
    padding: 20px;
  }

  .payment-method {
    padding: 16px;
  }

  .method-icon {
    width: 48px;
    height: 48px;
    font-size: 24px;
  }

  .payment-actions {
    flex-direction: column;
  }

  .cancel-btn,
  .pay-btn {
    width: 100%;
  }
}
</style>
