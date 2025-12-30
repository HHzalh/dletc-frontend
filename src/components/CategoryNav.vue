<template>
  <div class="category-nav">
    <div class="nav-container">
      <div :class="['nav-item', { active: activeKey === 'home' }]" @click="handleNavClick('home')">
        首页
      </div>
      <div :class="['nav-item', { active: activeKey === 'all' }]" @click="handleNavClick('all')">
        全部鲜花
      </div>
      <div
        v-for="category in displayedCategories"
        :key="category.id"
        :class="['nav-item', { active: activeKey === category.id?.toString() }]"
        @click="handleNavClick(category.id?.toString() || '')"
      >
        {{ category.name }}
        <span v-if="category.name?.includes('爱情')" class="hot-badge">HOT</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { listFirstLevelCategories } from '@/api/commodityCategoryController'

const router = useRouter()
const categories = ref<API.CommodityCategory[]>([])

// 当前激活的导航项
const activeKey = computed(() => {
  const currentRoute = router.currentRoute.value
  if (currentRoute.path === '/') {
    const categoryId = currentRoute.query.categoryId as string
    return categoryId || 'home'
  }
  if (currentRoute.path === '/commodities') {
    return 'all'
  }
  return 'home'
})

// 只显示前11个分类（首页 + 全部鲜花 + 9个分类 = 11个）
const displayedCategories = computed(() => {
  return categories.value.slice(0, 9)
})

// 加载分类列表
const loadCategories = async () => {
  try {
    const res = await listFirstLevelCategories()
    if (res.data?.code === 0 && res.data?.data) {
      categories.value = res.data.data
    }
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

// 处理导航点击
const handleNavClick = (key: string) => {
  if (key === 'home') {
    router.push('/')
  } else if (key === 'all') {
    router.push('/commodities')
  } else {
    // 跳转到主页并滚动到对应分类
    router
      .push({
        path: '/',
        query: { categoryId: key },
      })
      .then(() => {
        // 等待页面加载后滚动到对应分类
        setTimeout(() => {
          const element = document.getElementById(`category-${key}`)
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }, 300)
      })
  }
}

onMounted(() => {
  loadCategories()
})
</script>

<style scoped>
.category-nav {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  background: transparent;
  border-bottom: 1px solid rgba(240, 240, 240, 0.5);
  position: relative;
  z-index: 10;
  box-shadow: none;
}

.nav-container {
  display: flex;
  align-items: center;
  gap: 0;
  height: 56px;
}

.nav-item {
  position: relative;
  padding: 0 24px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #333;
  cursor: pointer;
  transition: all 0.3s ease;
  border-bottom: 3px solid transparent;
  user-select: none;
}

.nav-item:hover {
  color: #ff6b9d;
  background: rgba(255, 107, 157, 0.05);
}

.nav-item.active {
  color: #ff6b9d;
  font-weight: 600;
  border-bottom-color: #ff6b9d;
  background: rgba(255, 107, 157, 0.08);
}

.hot-badge {
  position: absolute;
  top: 4px;
  right: 8px;
  background: #ff4d4f;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 10px;
  line-height: 1.2;
  transform: scale(0.85);
}

@media (max-width: 768px) {
  .nav-container {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }

  .nav-container::-webkit-scrollbar {
    display: none;
  }

  .nav-item {
    padding: 0 16px;
    font-size: 14px;
    white-space: nowrap;
    flex-shrink: 0;
  }
}
</style>
