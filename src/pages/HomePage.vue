<template>
  <main class="home-page">
    <!-- 分类导航和轮播图容器 -->
    <div class="nav-carousel-wrapper">
      <!-- 分类导航 -->
      <div class="category-nav-wrapper">
        <CategoryNav />
      </div>
      <!-- 轮播图区域 -->
      <div class="carousel-section">
        <HomeCarousel />
      </div>
    </div>

    <!-- 商品分类和商品展示区域 -->
    <div class="content-section">
      <div
        v-for="(category, index) in categories"
        :id="`category-${category.id}`"
        :key="category.id"
        :class="`category-gradient-${(index % 4) + 1}`"
        class="category-section"
      >
        <!-- 分类标题 -->
        <div class="category-header">
          <h2 class="category-title">{{ category.name }}</h2>
          <p v-if="category.subtitle" class="category-subtitle">
            {{ category.subtitle }}
          </p>
        </div>

        <!-- 商品网格 -->
        <div class="commodity-grid">
          <div
            v-for="(commodity, index) in category.commodities"
            :key="commodity.id"
            :class="`border-color-${(index % 8) + 1}`"
            class="commodity-card"
          >
            <div class="commodity-image-wrapper" @click="handleCommodityClick(commodity)">
              <img
                :alt="commodity.name"
                :src="commodity.imageUrl || 'https://picsum.photos/300/300?random=' + commodity.id"
                class="commodity-image"
              />
            </div>
            <div class="commodity-info" @click="handleCommodityClick(commodity)">
              <h3 class="commodity-title">{{ commodity.name }}</h3>
              <p v-if="commodity.commoditySpec" class="commodity-spec">
                {{ commodity.commoditySpec }}
              </p>
              <div class="commodity-price">
                <span class="price-symbol">￥</span>
                <span class="price-value">{{ commodity.price?.toFixed(2) || '0.00' }}</span>
              </div>
              <div class="commodity-meta">
                <div class="commodity-sales">
                  <span class="sales-label">销量：</span>
                  <span class="sales-value">{{ commodity.sales || 0 }}</span>
                </div>
                <div class="commodity-stock">
                  <span class="stock-label">库存：</span>
                  <span class="stock-value">{{ commodity.inventory || 0 }}</span>
                </div>
              </div>
            </div>
            <div class="commodity-actions">
              <a-button class="action-btn add-cart-btn" @click.stop="handleAddToCart(commodity)">
                <ShoppingCartOutlined />
                加入购物车
              </a-button>
              <a-button
                class="action-btn buy-now-btn"
                type="primary"
                @click.stop="handleBuyNow(commodity)"
              >
                立即购买
              </a-button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 悬浮购物车 -->
    <FloatingCart ref="floatingCartRef" />
  </main>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { ShoppingCartOutlined } from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import HomeCarousel from '@/components/HomeCarousel.vue'
import FloatingCart from '@/components/FloatingCart.vue'
import CategoryNav from '@/components/CategoryNav.vue'
import { listFirstLevelCategories } from '@/api/commodityCategoryController'
import { listCommodityByPage } from '@/api/commodityController'
import { addSingle } from '@/api/shoppingCartController'
import { directBuy } from '@/api/userOrderController'
import { useLoginUserStore } from '@/stores/loginUser'
// 类型定义在全局命名空间 API 中，无需导入

// 分类数据（包含该分类下的商品）
interface CategoryWithCommodities extends CommodityCategory {
  subtitle?: string
  commodities: CommodityInfoVo[]
}

const categories = ref<CategoryWithCommodities[]>([])
const router = useRouter()
const loginUserStore = useLoginUserStore()
const floatingCartRef = ref<InstanceType<typeof FloatingCart>>()

// 检查登录状态
const checkLogin = (): boolean => {
  return !!(loginUserStore.loginUser && loginUserStore.loginUser.userId)
}

// 加入购物车
const handleAddToCart = async (commodity: CommodityInfoVo) => {
  if (!checkLogin()) {
    message.warning('请先登录')
    router.push(`/user/login?redirect=${router.currentRoute.value.fullPath}`)
    return
  }

  try {
    const res = await addSingle({
      productId: commodity.id,
    })
    if (res.data.code === 0) {
      message.success('已加入购物车')
      // 刷新悬浮购物车数量
      floatingCartRef.value?.refresh()
    } else {
      message.error(res.data.message || '加入购物车失败')
    }
  } catch (error) {
    message.error('加入购物车失败')
  }
}

// 立即购买
const handleBuyNow = async (commodity: CommodityInfoVo) => {
  if (!checkLogin()) {
    message.warning('请先登录')
    router.push(`/user/login?redirect=${router.currentRoute.value.fullPath}`)
    return
  }

  try {
    const res = await directBuy({
      productId: commodity.id,
      quantity: 1,
    })
    if (res.data.code === 0 && res.data.data) {
      // 检查是否有缺货商品
      if (res.data.data.outOfStockIds && res.data.data.outOfStockIds.length > 0) {
        message.warning('部分商品缺货，订单已创建但未包含缺货商品')
      } else {
        message.success('订单创建成功')
      }
      // 跳转到支付页面
      // 将订单ID转换为字符串，避免大整数精度丢失
      if (res.data.data.orderId) {
        const orderIdStr = String(res.data.data.orderId)
        router.push(`/user/payment?orderId=${orderIdStr}`)
      } else {
        router.push('/')
      }
    } else {
      message.error(res.data.message || '购买失败')
    }
  } catch (error) {
    message.error('购买失败')
  }
}

// 加载分类数据
const loadCategories = async () => {
  try {
    const res = await listFirstLevelCategories()
    if (res.data?.code === 0 && res.data?.data) {
      const categoryList = res.data.data

      // 为每个分类加载商品
      const categoryPromises = categoryList.map(async (category) => {
        try {
          // 获取该分类下的前8个商品
          const commodityRes = await listCommodityByPage({
            categoryId: category.id,
            pageNum: 1,
            pageSize: 8,
            status: 1, // 只获取上架的商品
          })

          const commodities = commodityRes.data?.data?.records?.slice(0, 8) || []

          // 根据分类名称设置副标题
          let subtitle = ''
          if (category.name?.includes('爱情')) {
            subtitle = '选取优质花材，每一束都是精心制作'
          } else if (category.name?.includes('友情')) {
            subtitle = '精美花束，传递浓浓深情'
          } else if (category.name?.includes('商业') || category.name?.includes('商务')) {
            subtitle = '合作庆典时刻，提供多样化的庆典花艺方案'
          } else if (category.name?.includes('永生')) {
            subtitle = '采用先进的保存技术，见证爱情的每一个甜蜜瞬间'
          } else {
            subtitle = '精选优质花材，为您呈现最美花艺'
          }

          return {
            ...category,
            subtitle,
            commodities,
          }
        } catch (error) {
          console.error(`加载分类 ${category.name} 的商品失败:`, error)
          return {
            ...category,
            subtitle: '精选优质花材，为您呈现最美花艺',
            commodities: [],
          }
        }
      })

      categories.value = await Promise.all(categoryPromises)
    }
  } catch (error) {
    console.error('加载分类数据失败:', error)
    message.error('加载分类数据失败')
  }
}

// 处理商品点击事件
const handleCommodityClick = (commodity: CommodityInfoVo) => {
  // TODO: 后续接入商品详情页路由
  console.log('点击商品:', commodity)
  // router.push(`/commodity/${commodity.id}`)
}

onMounted(async () => {
  // 尝试获取登录用户信息
  try {
    await loginUserStore.fetchLoginUser()
  } catch (error) {
    // 未登录时忽略错误
  }
  await loadCategories()

  // 如果路由中有 categoryId 参数，滚动到对应分类
  const categoryId = router.currentRoute.value.query.categoryId as string
  if (categoryId) {
    setTimeout(() => {
      const element = document.getElementById(`category-${categoryId}`)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 500)
  }
})
</script>

<style scoped>
.home-page {
  width: 100%;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 50%, #f5f7fa 100%);
  background-size: 200% 200%;
  animation: gradientShift 15s ease infinite;
  min-height: 100vh;
  position: relative;
}

.home-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    radial-gradient(circle at 20% 50%, rgba(255, 107, 157, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(255, 143, 171, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 40% 20%, rgba(195, 207, 226, 0.1) 0%, transparent 50%);
  pointer-events: none;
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

/* 分类导航区域 */
.category-nav-wrapper {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  position: relative;
  z-index: 10;
}

/* 轮播图区域 */
.carousel-section {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  background: transparent;
  padding: 20px 20px 0 20px;
  position: relative;
  z-index: 1;
}

/* 导航和轮播图容器 */
.nav-carousel-wrapper {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

/* 内容区域 */
.content-section {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 40px 20px;
  position: relative;
  z-index: 1;
}

/* 分类区域 */
.category-section {
  margin-bottom: 60px;
  border-radius: 16px;
  padding: 50px 40px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.category-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0.6;
  z-index: 0;
}

.category-section > * {
  position: relative;
  z-index: 1;
}

.category-section:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.16);
}

/* 不同分类的渐变背景 - 使用更浅的颜色 */
.category-gradient-1::before {
  background: linear-gradient(135deg, #e0e7ff 0%, #ddd6fe 100%);
}

.category-gradient-2::before {
  background: linear-gradient(135deg, #fce7f3 0%, #fde2e4 100%);
}

.category-gradient-3::before {
  background: linear-gradient(135deg, #dbeafe 0%, #cffafe 100%);
}

.category-gradient-4::before {
  background: linear-gradient(135deg, #d1fae5 0%, #ccfbf1 100%);
}

.category-gradient-1,
.category-gradient-2,
.category-gradient-3,
.category-gradient-4 {
  background: #fff;
}

.category-gradient-1 .category-title,
.category-gradient-2 .category-title,
.category-gradient-3 .category-title,
.category-gradient-4 .category-title {
  color: #333;
}

.category-gradient-1 .category-subtitle,
.category-gradient-2 .category-subtitle,
.category-gradient-3 .category-subtitle,
.category-gradient-4 .category-subtitle {
  color: #666;
}

.category-gradient-1 .category-header::after {
  background: linear-gradient(90deg, #a78bfa, #8b5cf6);
}

.category-gradient-2 .category-header::after {
  background: linear-gradient(90deg, #f472b6, #ec4899);
}

.category-gradient-3 .category-header::after {
  background: linear-gradient(90deg, #60a5fa, #3b82f6);
}

.category-gradient-4 .category-header::after {
  background: linear-gradient(90deg, #34d399, #10b981);
}

.category-header {
  text-align: center;
  margin-bottom: 40px;
  padding-bottom: 20px;
  position: relative;
}

.category-header::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 3px;
  background: linear-gradient(90deg, #ff6b9d, #ff8fab);
  border-radius: 2px;
}

.category-title {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin: 0 0 10px 0;
  letter-spacing: 1px;
}

.category-subtitle {
  font-size: 16px;
  color: #999;
  margin: 0;
  font-weight: 300;
}

/* 商品网格 */
.commodity-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

/* 商品卡片 */
.commodity-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 3px solid;
  display: flex;
  flex-direction: column;
  position: relative;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

/* 不同颜色的边框 */
.border-color-1 {
  border-color: #ff6b9d;
}

.border-color-2 {
  border-color: #4facfe;
}

.border-color-3 {
  border-color: #43e97b;
}

.border-color-4 {
  border-color: #f093fb;
}

.border-color-5 {
  border-color: #ffd93d;
}

.border-color-6 {
  border-color: #6c5ce7;
}

.border-color-7 {
  border-color: #fd79a8;
}

.border-color-8 {
  border-color: #00b894;
}

.commodity-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.25);
  border-width: 4px;
}

.commodity-image-wrapper {
  width: 100%;
  height: 220px;
  overflow: hidden;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  position: relative;
  cursor: pointer;
}

.commodity-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.commodity-card:hover .commodity-image {
  transform: scale(1.1);
}

.commodity-info {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #fff;
  cursor: pointer;
}

.commodity-actions {
  padding: 0 20px 20px 20px;
  display: flex;
  gap: 12px;
  background: #fff;
}

.action-btn {
  flex: 1;
  height: 40px;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.add-cart-btn {
  background: #f5f5f5;
  border-color: #d9d9d9;
  color: #333;
}

.add-cart-btn:hover {
  background: #e6f7ff;
  border-color: #ff6b9d;
  color: #ff6b9d;
}

.buy-now-btn {
  background: linear-gradient(135deg, #ff6b9d 0%, #ff8fab 100%);
  border: none;
}

.buy-now-btn:hover {
  background: linear-gradient(135deg, #ff8fab 0%, #ff6b9d 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 157, 0.4);
}

.commodity-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.commodity-spec {
  font-size: 14px;
  color: #999;
  margin: 0 0 12px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.commodity-price {
  display: flex;
  align-items: baseline;
}

.price-symbol {
  font-size: 16px;
  color: #ff6b9d;
  font-weight: 600;
}

.price-value {
  font-size: 24px;
  color: #ff6b9d;
  font-weight: bold;
}

.commodity-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
  gap: 8px;
}

.commodity-sales {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  border-radius: 6px;
  font-size: 14px;
  width: fit-content;
}

.sales-label {
  color: #fff;
  font-weight: 500;
}

.sales-value {
  color: #fff;
  font-weight: 700;
  font-size: 16px;
}

.commodity-stock {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: linear-gradient(135deg, #ff6b9d 0%, #ff8fab 100%);
  border-radius: 6px;
  font-size: 14px;
  width: fit-content;
}

.stock-label {
  color: #fff;
  font-weight: 500;
}

.stock-value {
  color: #fff;
  font-weight: 700;
  font-size: 16px;
}

/* 确保商品卡片在渐变背景上正常显示 */
.category-section .commodity-card {
  background: #fff;
}

.category-section .commodity-title {
  color: #333;
}

.category-section .commodity-spec {
  color: #999;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .commodity-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .content-section {
    padding: 20px 15px;
  }

  .category-section {
    padding: 30px 20px;
    margin-bottom: 40px;
  }

  .category-title {
    font-size: 24px;
  }

  .commodity-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }

  .commodity-image-wrapper {
    height: 160px;
  }

  .commodity-info {
    padding: 15px;
  }

  .commodity-title {
    font-size: 16px;
  }

  .price-value {
    font-size: 20px;
  }
}

@media (max-width: 480px) {
  .commodity-grid {
    grid-template-columns: 1fr;
  }
}
</style>
