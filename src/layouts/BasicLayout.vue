<template>
  <a-layout class="basic-layout">
    <!-- 顶部导航栏 -->
    <GlobalHeader />
    <!-- 主要内容区域 -->
    <a-layout-content class="main-content">
      <router-view />
    </a-layout-content>
    <!-- 底部版权信息 -->
    <GlobalFooter />
    <!-- 购物车面板（全局共享） -->
    <CartPanel v-model:visible="cartPanelVisible" @refresh="handleCartRefresh" />
  </a-layout>
</template>

<script lang="ts" setup>
import { provide, ref } from 'vue'
import GlobalHeader from '@/components/GlobalHeader.vue'
import GlobalFooter from '@/components/GlobalFooter.vue'
import CartPanel from '@/components/CartPanel.vue'

// 购物车面板显示状态（全局共享）
const cartPanelVisible = ref(false)

// 提供购物车面板控制方法给子组件
const openCartPanel = () => {
  cartPanelVisible.value = true
}

const closeCartPanel = () => {
  cartPanelVisible.value = false
}

// 提供购物车面板状态和方法
provide('cartPanel', {
  visible: cartPanelVisible,
  open: openCartPanel,
  close: closeCartPanel,
})

// 购物车刷新处理
const handleCartRefresh = () => {
  // 可以在这里触发全局购物车数量刷新
}
</script>

<style scoped>
.basic-layout {
  background: none;
}

.main-content {
  width: 100%;
  padding: 0;
  background: none;
  margin: 0;
}
</style>
