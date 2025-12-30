<template>
  <div>
    <div
      ref="cartRef"
      :style="{ top: position.y + 'px', right: position.x + 'px' }"
      class="floating-cart"
      @click="handleCartClick"
    >
      <a-badge :count="cartCount" :number-style="{ backgroundColor: '#ff6b9d' }">
        <div class="cart-icon">
          <ShoppingCartOutlined :style="{ fontSize: '24px', color: '#fff' }" />
        </div>
      </a-badge>
    </div>
    <CartPanel v-model:visible="panelVisible" @refresh="handleRefresh" />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { ShoppingCartOutlined } from '@ant-design/icons-vue'
import { list } from '@/api/shoppingCartController'
import CartPanel from './CartPanel.vue'

const cartRef = ref<HTMLElement>()
const position = reactive({ x: 20, y: 200 })
const cartCount = ref(0)
const panelVisible = ref(false)
let isDragging = false
let startX = 0
let startY = 0
let offsetX = 0
let offsetY = 0

// 加载购物车数量（只在需要时调用，不在主页自动加载）
const loadCartCount = async () => {
  try {
    const res = await list()
    if (res.data.code === 0 && res.data.data) {
      cartCount.value = res.data.data.length
    } else {
      cartCount.value = 0
    }
  } catch (error) {
    // 未登录时忽略错误
    cartCount.value = 0
  }
}

// 处理购物车点击
const handleCartClick = () => {
  panelVisible.value = true
}

// 处理刷新
const handleRefresh = () => {
  loadCartCount()
}

// 鼠标按下
const handleMouseDown = (e: MouseEvent) => {
  if (!cartRef.value) return
  isDragging = true
  const rect = cartRef.value.getBoundingClientRect()
  startX = e.clientX
  startY = e.clientY
  offsetX = e.clientX - rect.left
  offsetY = e.clientY - rect.top
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
  e.preventDefault()
}

// 鼠标移动
const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging || !cartRef.value) return
  const newX = window.innerWidth - e.clientX - (cartRef.value.offsetWidth - offsetX)
  const newY = e.clientY - offsetY

  // 限制在可视区域内
  const maxX = window.innerWidth - cartRef.value.offsetWidth - 20
  const maxY = window.innerHeight - cartRef.value.offsetHeight - 20

  position.x = Math.max(20, Math.min(newX, maxX))
  position.y = Math.max(20, Math.min(newY, maxY))
}

// 鼠标释放
const handleMouseUp = () => {
  isDragging = false
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
}

// 处理滚动
const handleScroll = () => {
  if (!isDragging && cartRef.value) {
    // 保持相对位置，可以随页面滚动
    // 这里可以根据需要调整逻辑
  }
}

onMounted(() => {
  // 只在组件挂载时加载一次数量，不自动刷新
  // 只有在用户操作后（如加入购物车）才刷新
  if (cartRef.value) {
    cartRef.value.addEventListener('mousedown', handleMouseDown)
  }
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  if (cartRef.value) {
    cartRef.value.removeEventListener('mousedown', handleMouseDown)
  }
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
})

// 暴露刷新方法供外部调用
defineExpose({
  refresh: loadCartCount,
})
</script>

<style scoped>
.floating-cart {
  position: fixed;
  z-index: 1000;
  cursor: pointer;
  user-select: none;
  transition: transform 0.2s ease;
}

.floating-cart:hover {
  transform: scale(1.1);
}

.cart-icon {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #ff6b9d 0%, #ff8fab 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(255, 107, 157, 0.4);
  transition: all 0.3s ease;
}

.cart-icon:hover {
  box-shadow: 0 6px 16px rgba(255, 107, 157, 0.6);
  transform: scale(1.05);
}

.floating-cart :deep(.ant-badge) {
  cursor: pointer;
}

.floating-cart :deep(.ant-badge-count) {
  box-shadow: 0 0 0 2px #fff;
}
</style>
