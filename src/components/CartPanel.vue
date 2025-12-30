<template>
  <div v-if="visible" class="cart-panel-overlay" @click.self="handleClose">
    <div class="cart-panel">
      <div class="cart-panel-header">
        <h2 class="cart-panel-title">购物车</h2>
        <div class="header-actions">
          <a-button v-if="cartItems.length > 0" danger size="small" @click="handleClearCart">
            清空购物车
          </a-button>
          <a-button type="text" @click="handleClose">
            <template #icon>
              <CloseOutlined />
            </template>
          </a-button>
        </div>
      </div>

      <div v-if="loading" class="cart-panel-loading">
        <a-spin size="large" />
      </div>

      <div v-else-if="cartItems.length === 0" class="cart-panel-empty">
        <a-empty description="购物车是空的，快去选购吧~">
          <a-button type="primary" @click="handleGoShopping">去购物</a-button>
        </a-empty>
      </div>

      <div v-else class="cart-panel-content">
        <div class="cart-panel-list">
          <div v-for="item in cartItems" :key="item.id" class="cart-panel-item">
            <a-checkbox
              v-model:checked="item.selected"
              class="item-checkbox"
              @change="handleSelectChange"
            />
            <div class="item-image">
              <img
                :alt="item.productName"
                :src="item.image || 'https://picsum.photos/100/100?random=' + item.id"
              />
            </div>
            <div class="item-info">
              <h3 class="item-name">{{ item.productName }}</h3>
              <div class="item-price">￥{{ item.price?.toFixed(2) }}</div>
            </div>
            <div class="item-quantity">
              <a-button-group>
                <a-button :disabled="item.quantity === 1" @click="handleDecrease(item)">
                  <template #icon>
                    <MinusOutlined />
                  </template>
                </a-button>
                <a-input-number
                  v-model:value="item.quantity"
                  :max="999"
                  :min="1"
                  class="quantity-input"
                  @change="handleQuantityChange(item)"
                />
                <a-button @click="handleIncrease(item)">
                  <template #icon>
                    <PlusOutlined />
                  </template>
                </a-button>
              </a-button-group>
            </div>
            <div class="item-total">
              <div class="total-price">
                ￥{{ ((item.price || 0) * (item.quantity || 1)).toFixed(2) }}
              </div>
            </div>
            <div class="item-actions">
              <a-button danger type="link" @click="handleDelete(item.id)">删除</a-button>
            </div>
          </div>
        </div>

        <div class="cart-panel-summary">
          <div class="summary-info">
            <div class="summary-row">
              <span>已选商品：</span>
              <span class="summary-value">{{ selectedCount }} 件</span>
            </div>
            <div class="summary-row">
              <span>合计：</span>
              <span class="summary-value total-amount">￥{{ totalAmount.toFixed(2) }}</span>
            </div>
          </div>
          <a-button
            :disabled="selectedCount === 0"
            class="checkout-btn"
            size="large"
            type="primary"
            @click="handleCheckout"
          >
            结算 ({{ selectedCount }})
          </a-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { CloseOutlined, MinusOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import { addOrUpdate, clean, deleteByIds, list } from '@/api/shoppingCartController'
import { submit } from '@/api/userOrderController'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  refresh: []
}>()

const router = useRouter()
const loading = ref(false)
const cartItems = ref<(API.ShoppingCart & { selected?: boolean })[]>([])

// 计算已选商品数量
const selectedCount = computed(() => {
  return cartItems.value.filter((item) => item.selected).length
})

// 计算总金额
const totalAmount = computed(() => {
  return cartItems.value
    .filter((item) => item.selected)
    .reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0)
})

// 加载购物车数据
const loadCart = async () => {
  if (!props.visible) return
  loading.value = true
  try {
    const res = await list()
    if (res.data.code === 0 && res.data.data) {
      cartItems.value = res.data.data.map((item) => ({
        ...item,
        selected: true, // 默认全选
      }))
    }
  } catch (error) {
    message.error('加载购物车失败')
    cartItems.value = []
  } finally {
    loading.value = false
  }
}

// 监听 visible 变化，只在显示时加载
watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      loadCart()
    }
  },
  { immediate: true },
)

// 关闭面板
const handleClose = () => {
  emit('update:visible', false)
}

// 去购物
const handleGoShopping = () => {
  handleClose()
  router.push('/')
}

// 增加数量
const handleIncrease = async (item: API.ShoppingCart & { selected?: boolean }) => {
  const newQuantity = (item.quantity || 1) + 1
  await updateQuantity(item, newQuantity)
}

// 减少数量
const handleDecrease = async (item: API.ShoppingCart & { selected?: boolean }) => {
  if (item.quantity && item.quantity > 1) {
    const newQuantity = item.quantity - 1
    await updateQuantity(item, newQuantity)
  }
}

// 更新数量
const updateQuantity = async (
  item: API.ShoppingCart & { selected?: boolean },
  quantity: number,
) => {
  try {
    const res = await addOrUpdate({
      productId: item.productId,
      quantity,
    })
    if (res.data.code === 0) {
      item.quantity = quantity
      message.success('更新成功')
      emit('refresh')
    } else {
      message.error(res.data.message || '更新失败')
    }
  } catch (error) {
    message.error('更新失败')
  }
}

// 数量输入框变化
const handleQuantityChange = async (item: API.ShoppingCart & { selected?: boolean }) => {
  if (item.quantity && item.quantity > 0) {
    await updateQuantity(item, item.quantity)
  }
}

// 选择变化
const handleSelectChange = () => {
  // 选择状态变化时的处理
}

// 删除商品
const handleDelete = async (id: number | undefined) => {
  if (!id) return
  try {
    const res = await deleteByIds([id.toString()])
    if (res.data.code === 0) {
      message.success('删除成功')
      await loadCart()
      emit('refresh')
    } else {
      message.error(res.data.message || '删除失败')
    }
  } catch (error) {
    message.error('删除失败')
  }
}

// 清空购物车
const handleClearCart = async () => {
  try {
    const res = await clean()
    if (res.data.code === 0) {
      message.success('已清空购物车')
      await loadCart()
      emit('refresh')
    } else {
      message.error(res.data.message || '清空失败')
    }
  } catch (error) {
    message.error('清空失败')
  }
}

// 结算
const handleCheckout = async () => {
  const selectedItems = cartItems.value.filter((item) => item.selected)
  if (selectedItems.length === 0) {
    message.warning('请选择要结算的商品')
    return
  }

  try {
    const shoppingCartIds = selectedItems.map((item) => item.id!).filter((id) => id !== undefined)
    const res = await submit({
      shoppingCartIds,
    })
    if (res.data.code === 0 && res.data.data) {
      // 检查是否有缺货商品
      if (res.data.data.outOfStockIds && res.data.data.outOfStockIds.length > 0) {
        message.warning('部分商品缺货，订单已创建但未包含缺货商品')
      } else {
        message.success('订单提交成功')
      }
      handleClose()
      await loadCart()
      emit('refresh')
      // 跳转到支付页面
      // 将订单ID转换为字符串，避免大整数精度丢失
      if (res.data.data.orderId) {
        const orderIdStr = String(res.data.data.orderId)
        router.push(`/user/payment?orderId=${orderIdStr}`)
      } else {
        router.push('/')
      }
    } else {
      message.error(res.data.message || '结算失败')
    }
  } catch (error) {
    message.error('结算失败')
  }
}

// 暴露刷新方法
defineExpose({
  refresh: loadCart,
})
</script>

<style scoped>
.cart-panel-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.cart-panel {
  width: 75vw;
  max-width: 1200px;
  max-height: 85vh;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease;
  overflow: hidden;
}

@keyframes slideUp {
  from {
    transform: translateY(50px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.cart-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cart-panel-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.cart-panel-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

.cart-panel-empty {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  padding: 40px;
}

.cart-panel-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}

.cart-panel-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px 24px;
}

.cart-panel-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  margin-bottom: 12px;
  transition: all 0.3s ease;
}

.cart-panel-item:hover {
  background: rgba(255, 255, 255, 0.8);
  border-color: #ff6b9d;
  box-shadow: 0 2px 8px rgba(255, 107, 157, 0.2);
}

.item-checkbox {
  flex-shrink: 0;
}

.item-image {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin: 0 0 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-price {
  font-size: 14px;
  color: #999;
}

.item-quantity {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quantity-input {
  width: 80px;
}

.item-total {
  width: 100px;
  text-align: right;
}

.total-price {
  font-size: 18px;
  font-weight: 600;
  color: #ff6b9d;
}

.item-actions {
  flex-shrink: 0;
}

.cart-panel-summary {
  padding: 20px 24px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}

.summary-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 16px;
  color: #666;
}

.summary-value {
  font-weight: 600;
  color: #333;
}

.total-amount {
  font-size: 24px;
  color: #ff6b9d;
}

.checkout-btn {
  height: 48px;
  padding: 0 40px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #ff6b9d 0%, #ff8fab 100%);
  border: none;
}

.checkout-btn:hover {
  background: linear-gradient(135deg, #ff8fab 0%, #ff6b9d 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 157, 0.4);
}

@media (max-width: 768px) {
  .cart-panel {
    width: 90vw;
    max-height: 90vh;
  }

  .cart-panel-item {
    flex-wrap: wrap;
  }

  .item-info {
    width: 100%;
    order: 3;
  }

  .item-quantity {
    order: 4;
  }

  .item-total {
    order: 5;
    width: auto;
  }

  .item-actions {
    order: 6;
  }

  .cart-panel-summary {
    flex-direction: column;
    gap: 16px;
  }

  .checkout-btn {
    width: 100%;
  }
}
</style>
