<template>
  <div class="carousel-container">
    <a-carousel
      v-if="carouselItems.length > 0"
      ref="carouselRef"
      :autoplay="true"
      :autoplay-speed="5000"
      :dots="true"
      :effect="'fade'"
      class="home-carousel"
    >
      <div
        v-for="(item, index) in carouselItems"
        :key="item.id || index"
        class="carousel-item"
        @click="handleCarouselClick(item)"
      >
        <div class="carousel-image-wrapper">
          <img
            :alt="item.name || '商品图片'"
            :src="item.imageUrl || 'https://picsum.photos/1400/550?random=' + index"
            class="carousel-image"
          />
          <div class="carousel-overlay">
            <h2 class="carousel-title">{{ item.name || '商品名称' }}</h2>
            <p class="carousel-subtitle">
              <span class="price-info">￥{{ item.price?.toFixed(2) || '0.00' }}</span>
              <span class="sales-info">销量：{{ item.sales || 0 }}</span>
            </p>
          </div>
        </div>
      </div>
    </a-carousel>
    <div v-else class="carousel-loading">
      <a-spin size="large" />
    </div>
    <!-- 左右导航箭头 -->
    <div v-if="carouselItems.length > 0" class="carousel-nav prev" @click="prevSlide">
      <LeftOutlined />
    </div>
    <div v-if="carouselItems.length > 0" class="carousel-nav next" @click="nextSlide">
      <RightOutlined />
    </div>

    <!-- 商品详情弹窗 -->
    <a-modal
      v-model:open="commodityDetailVisible"
      :footer="null"
      :z-index="2000"
      title="商品详情"
      width="900px"
    >
      <div v-if="selectedCommodity" class="commodity-detail">
        <div class="commodity-detail-header">
          <div class="commodity-detail-image">
            <a-image
              :alt="selectedCommodity.name || '商品图片'"
              :height="400"
              :preview="{ zIndex: 10000 }"
              :src="selectedCommodity.imageUrl || 'https://picsum.photos/400/400?random=1'"
              :width="400"
              fallback="https://picsum.photos/400/400?random=1"
            />
          </div>
          <div class="commodity-detail-info">
            <h2 class="commodity-detail-name">{{ selectedCommodity.name || '商品名称' }}</h2>
            <div class="commodity-detail-item">
              <span class="item-label">规格：</span>
              <span class="item-value">{{ selectedCommodity.commoditySpec || '-' }}</span>
            </div>
            <div class="commodity-detail-item">
              <span class="item-label">所属分类：</span>
              <span class="item-value">{{ selectedCommodity.categoryName || '-' }}</span>
            </div>
            <div class="commodity-detail-item">
              <span class="item-label">单价：</span>
              <span class="item-value price-value">
                <span class="price-symbol">￥</span>
                {{ selectedCommodity.price?.toFixed(2) || '0.00' }}
              </span>
            </div>
            <div class="commodity-detail-item">
              <span class="item-label">销量：</span>
              <span class="item-value">{{ selectedCommodity.sales || 0 }}</span>
            </div>
            <div class="commodity-detail-item">
              <span class="item-label">库存：</span>
              <span class="item-value">{{ selectedCommodity.inventory || 0 }}</span>
            </div>
            <div class="commodity-detail-actions">
              <a-button
                class="action-btn add-cart-btn"
                size="large"
                @click="handleAddToCart(selectedCommodity)"
              >
                <ShoppingCartOutlined />
                加入购物车
              </a-button>
              <a-button
                class="action-btn buy-now-btn"
                size="large"
                type="primary"
                @click="handleBuyNow(selectedCommodity)"
              >
                立即购买
              </a-button>
            </div>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { LeftOutlined, RightOutlined, ShoppingCartOutlined } from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import { listCommodityByPage, getById } from '@/api/commodityController'
import { addSingle } from '@/api/shoppingCartController'
import { directBuy } from '@/api/userOrderController'
import { useLoginUserStore } from '@/stores/loginUser'

const carouselRef = ref()
const router = useRouter()
const loginUserStore = useLoginUserStore()

// 轮播图商品数据
const carouselItems = ref<API.CommodityInfoVo[]>([])
const commodityDetailVisible = ref(false)
const selectedCommodity = ref<API.CommodityInfoVo | null>(null)

// 检查登录状态
const checkLogin = (): boolean => {
  return !!(loginUserStore.loginUser && loginUserStore.loginUser.userId)
}

// 处理轮播图点击事件
const handleCarouselClick = (item: API.CommodityInfoVo) => {
  // 打开商品详情弹窗
  selectedCommodity.value = item
  commodityDetailVisible.value = true
}

// 加入购物车
const handleAddToCart = async (commodity: API.CommodityInfoVo) => {
  if (!checkLogin()) {
    message.warning('请先登录')
    router.push(`/user/login?redirect=${router.currentRoute.value.fullPath}`)
    commodityDetailVisible.value = false
    return
  }

  try {
    const res = await addSingle({
      productId: commodity.id,
    })
    if (res.data.code === 0) {
      message.success('已加入购物车')
      commodityDetailVisible.value = false
    } else {
      message.error(res.data.message || '加入购物车失败')
    }
  } catch (error) {
    message.error('加入购物车失败')
  }
}

// 立即购买
const handleBuyNow = async (commodity: API.CommodityInfoVo) => {
  if (!checkLogin()) {
    message.warning('请先登录')
    router.push(`/user/login?redirect=${router.currentRoute.value.fullPath}`)
    commodityDetailVisible.value = false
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
      commodityDetailVisible.value = false
      // 跳转到支付页面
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

// 上一张
const prevSlide = () => {
  carouselRef.value?.prev()
}

// 下一张
const nextSlide = () => {
  carouselRef.value?.next()
}

// 加载轮播图数据（按销量排序，获取前5个商品）
const loadCarouselData = async () => {
  try {
    const res = await listCommodityByPage({
      pageNum: 1,
      pageSize: 5,
      status: 1, // 只获取上架的商品
      sortField: 'sales', // 按销量排序
      sortOrder: 'desc', // 降序
    })
    if (res.data?.code === 0 && res.data?.data?.records) {
      carouselItems.value = res.data.data.records.slice(0, 5)
    }
  } catch (error) {
    console.error('加载轮播图数据失败:', error)
  }
}

onMounted(async () => {
  // 尝试获取登录用户信息
  try {
    await loginUserStore.fetchLoginUser()
  } catch (error) {
    // 未登录时忽略错误
  }
  await loadCarouselData()
})
</script>

<style scoped>
.carousel-container {
  width: 100%;
  margin: 0 auto;
  position: relative;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.carousel-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 50px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition: all 0.3s ease;
  font-size: 20px;
  color: #333;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.carousel-nav:hover {
  background: rgba(255, 255, 255, 1);
  transform: translateY(-50%) scale(1.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.carousel-nav.prev {
  left: 20px;
}

.carousel-nav.next {
  right: 20px;
}

.home-carousel {
  width: 100%;
  height: 550px;
}

.carousel-item {
  width: 100%;
  height: 550px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.carousel-image-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
}

.carousel-image {
  width: 100%;
  height: 100%;
  object-fit: fill; /* 拉伸填充整个区域 */
  transition: transform 0.3s ease;
}

.carousel-item:hover .carousel-image {
  transform: scale(1.05);
}

.carousel-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
  padding: 60px 40px 40px;
  color: white;
}

.carousel-title {
  font-size: 48px;
  font-weight: bold;
  margin: 0 0 10px 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.carousel-subtitle {
  font-size: 24px;
  margin: 0;
  opacity: 0.9;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
  display: flex;
  gap: 20px;
  align-items: center;
}

.price-info {
  font-size: 28px;
  font-weight: bold;
  color: #ff6b9d;
}

.sales-info {
  font-size: 18px;
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 12px;
  border-radius: 12px;
}

.carousel-loading {
  width: 100%;
  height: 550px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 12px;
}

/* 自定义轮播图指示器样式 */
:deep(.ant-carousel .slick-dots) {
  bottom: 30px;
  z-index: 10;
}

:deep(.ant-carousel .slick-dots li) {
  margin: 0 6px;
}

:deep(.ant-carousel .slick-dots li button) {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.6);
  border: 2px solid rgba(255, 255, 255, 0.8);
  transition: all 0.3s ease;
}

:deep(.ant-carousel .slick-dots li button:hover) {
  background: rgba(255, 255, 255, 0.9);
  transform: scale(1.2);
}

:deep(.ant-carousel .slick-dots li.slick-active button) {
  background: #fff;
  width: 24px;
  border-radius: 6px;
  border-color: #fff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .home-carousel,
  .carousel-item {
    height: 300px;
  }

  .carousel-title {
    font-size: 28px;
  }

  .carousel-subtitle {
    font-size: 16px;
  }

  .carousel-overlay {
    padding: 30px 20px 20px;
  }

  .carousel-nav {
    width: 40px;
    height: 40px;
    font-size: 16px;
  }

  .carousel-nav.prev {
    left: 10px;
  }

  .carousel-nav.next {
    right: 10px;
  }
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

.commodity-detail-actions {
  display: flex;
  gap: 16px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 2px solid #f0f0f0;
}

.commodity-detail-actions .action-btn {
  flex: 1;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
}

.commodity-detail-actions .add-cart-btn {
  background: #f5f5f5;
  border-color: #d9d9d9;
  color: #333;
}

.commodity-detail-actions .add-cart-btn:hover {
  background: #e6f7ff;
  border-color: #ff6b9d;
  color: #ff6b9d;
}

.commodity-detail-actions .buy-now-btn {
  background: linear-gradient(135deg, #ff6b9d 0%, #ff8fab 100%);
  border: none;
}

.commodity-detail-actions .buy-now-btn:hover {
  background: linear-gradient(135deg, #ff8fab 0%, #ff6b9d 100%);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 157, 0.4);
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

  .commodity-detail-actions {
    flex-direction: column;
  }
}

/* 确保图片预览显示在最上层 */
:deep(.ant-image-preview-wrap) {
  z-index: 10000 !important;
}

:deep(.ant-image-preview) {
  z-index: 10000 !important;
}

:deep(.ant-image-preview-mask) {
  z-index: 10000 !important;
}
</style>
