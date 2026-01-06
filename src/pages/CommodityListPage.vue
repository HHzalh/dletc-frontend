<template>
  <main class="commodity-list-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">全部鲜花</h1>
      <p class="page-slogan">生活需要一点仪式感,鲜花传递真情</p>
    </div>

    <!-- 筛选和排序 -->
    <div class="filter-section">
      <div class="filter-left">
        <span class="filter-label">筛选：</span>
        <a-select
          v-model:value="searchParams.categoryId"
          allow-clear
          placeholder="分类"
          style="width: 150px"
          @change="handleFilterChange"
        >
          <a-select-option v-for="category in categoryList" :key="category.id" :value="category.id">
            {{ category.name }}
          </a-select-option>
        </a-select>
        <a-select
          v-model:value="priceRange"
          allow-clear
          placeholder="销售价"
          style="width: 150px; margin-left: 12px"
          @change="handlePriceRangeChange"
        >
          <a-select-option value="0-100">0-100元</a-select-option>
          <a-select-option value="100-200">100-200元</a-select-option>
          <a-select-option value="200-300">200-300元</a-select-option>
          <a-select-option value="300-500">300-500元</a-select-option>
          <a-select-option value="500-999999">500元以上</a-select-option>
        </a-select>
        <a-button style="margin-left: 12px" @click="handleReset">重置</a-button>
      </div>
      <div class="filter-right">
        <div class="sort-buttons">
          <a-button
            :type="sortType === 'sales' ? 'primary' : 'default'"
            @click="handleSortClick('sales')"
          >
            销量
            <template v-if="sortType === 'sales'">
              <ArrowUpOutlined v-if="sortOrder === 'asc'" />
              <ArrowDownOutlined v-else />
            </template>
          </a-button>
          <a-button
            :type="sortType === 'price' ? 'primary' : 'default'"
            @click="handleSortClick('price')"
          >
            价格
            <template v-if="sortType === 'price'">
              <ArrowUpOutlined v-if="sortOrder === 'asc'" />
              <ArrowDownOutlined v-else />
            </template>
          </a-button>
        </div>
        <span class="product-count">{{ total }}件商品</span>
      </div>
    </div>

    <!-- 商品列表 -->
    <div v-if="loading" class="loading-container">
      <a-spin size="large" />
    </div>

    <div v-else-if="data.length === 0" class="empty-container">
      <a-empty description="暂无商品" />
    </div>

    <div v-else class="commodity-list-wrapper">
      <div class="commodity-list">
        <div
          v-for="(commodity, index) in data"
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

    <!-- 悬浮购物车 -->
    <FloatingCart ref="floatingCartRef" />
  </main>
</template>

<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { ArrowDownOutlined, ArrowUpOutlined, ShoppingCartOutlined } from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import FloatingCart from '@/components/FloatingCart.vue'
import { listAll } from '@/api/commodityCategoryController'
import { listCommodityByPage } from '@/api/commodityController'
import { addSingle } from '@/api/shoppingCartController'
import { directBuy } from '@/api/userOrderController'
import { useLoginUserStore } from '@/stores/loginUser'

const router = useRouter()
const loginUserStore = useLoginUserStore()
const floatingCartRef = ref<InstanceType<typeof FloatingCart>>()

const loading = ref(false)
const rawData = ref<API.CommodityInfoVo[]>([]) // 原始数据
const total = ref(0)
const categoryList = ref<API.CommodityCategory[]>([])
const priceRange = ref<string | undefined>(undefined)
const sortType = ref<string | null>(null) // 当前排序字段：'sales' 或 'price'
const sortOrder = ref<'asc' | 'desc'>('asc') // 排序方向：'asc' 升序 或 'desc' 降序

// 计算排序后的数据（包含前端分页）
const data = computed(() => {
  let result = [...rawData.value]

  // 先进行排序
  if (sortType.value === 'sales') {
    result.sort((a, b) => {
      const salesA = a.sales || 0
      const salesB = b.sales || 0
      return sortOrder.value === 'asc' ? salesA - salesB : salesB - salesA
    })
  } else if (sortType.value === 'price') {
    result.sort((a, b) => {
      const priceA = a.price || 0
      const priceB = b.price || 0
      return sortOrder.value === 'asc' ? priceA - priceB : priceB - priceA
    })
  }

  // 前端分页切片
  const pageNum = searchParams.pageNum ?? 1
  const pageSize = searchParams.pageSize ?? 20
  const start = (pageNum - 1) * pageSize
  const end = start + pageSize

  return result.slice(start, end)
})

// 搜索条件
const searchParams = reactive<API.CommodityQueryRequest>({
  pageNum: 1,
  pageSize: 20,
  status: 1, // 只显示上架的商品
})

// 检查登录状态
const checkLogin = (): boolean => {
  return !!(loginUserStore.loginUser && loginUserStore.loginUser.userId)
}

// 加载分类列表
const loadCategories = async () => {
  try {
    const res = await listAll()
    if (res.data?.code === 0 && res.data?.data) {
      categoryList.value = res.data.data
    }
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

// 加载商品列表
const fetchData = async () => {
  loading.value = true
  try {
    const requestParams: API.CommodityQueryRequest = {
      pageNum: searchParams.pageNum ?? 1,
      pageSize: searchParams.pageSize ?? 20,
      status: 1,
    }

    // 添加分类筛选
    if (searchParams.categoryId) {
      requestParams.categoryId = searchParams.categoryId
    }

    // 添加价格区间
    if (priceRange.value) {
      const [min, max] = priceRange.value.split('-').map(Number)
      requestParams.minPrice = min
      requestParams.maxPrice = max === 999999 ? undefined : max
    }

    // 不传递排序参数给后端，在前端排序

    const res = await listCommodityByPage(requestParams)
    if (res.data.code === 0 && res.data.data) {
      let records = res.data.data.records ?? []

      // 前端价格筛选（如果后端不支持）
      if (priceRange.value) {
        const [min, max] = priceRange.value.split('-').map(Number)
        records = records.filter((item) => {
          const price = item.price || 0
          return price >= min && (max === 999999 || price <= max)
        })
      }

      rawData.value = records
      // 如果后端返回的数据量大于请求的pageSize，说明可能返回了所有数据，使用实际数据长度作为总数
      // 否则使用后端返回的total
      if (records.length > (searchParams.pageSize ?? 20)) {
        total.value = records.length
      } else {
        total.value = res.data.data.total ?? records.length
      }
    } else {
      message.error('加载商品列表失败，' + (res.data.message || '未知错误'))
    }
  } catch (error) {
    message.error('加载商品列表失败')
  } finally {
    loading.value = false
  }
}

// 筛选变化
const handleFilterChange = () => {
  searchParams.pageNum = 1
  fetchData()
}

// 价格区间变化
const handlePriceRangeChange = () => {
  searchParams.pageNum = 1
  fetchData()
}

// 排序点击处理（前端排序，不需要重新请求数据）
const handleSortClick = (field: 'sales' | 'price') => {
  if (sortType.value === field) {
    // 如果点击的是当前排序字段，切换升序/降序
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    // 如果点击的是新字段，设置为该字段，默认升序
    sortType.value = field
    sortOrder.value = 'asc'
  }
  // 前端排序，不需要重新请求数据，computed 会自动更新
}

// 重置筛选
const handleReset = () => {
  searchParams.categoryId = undefined
  priceRange.value = undefined
  sortType.value = null
  sortOrder.value = 'asc'
  searchParams.pageNum = 1
  fetchData()
}

// 分页变化
const handlePageChange = () => {
  fetchData()
  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 加入购物车
const handleAddToCart = async (commodity: API.CommodityInfoVo) => {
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
      floatingCartRef.value?.refresh()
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

// 处理商品点击事件
const handleCommodityClick = (commodity: API.CommodityInfoVo) => {
  // TODO: 后续接入商品详情页路由
  console.log('点击商品:', commodity)
}

onMounted(async () => {
  // 尝试获取登录用户信息
  try {
    await loginUserStore.fetchLoginUser()
  } catch (error) {
    // 未登录时忽略错误
  }

  // 从路由参数获取初始筛选条件
  const categoryId = router.currentRoute.value.query.categoryId
  if (categoryId) {
    searchParams.categoryId = Number(categoryId)
  }

  await loadCategories()
  await fetchData()
})
</script>

<style scoped>
.commodity-list-page {
  width: 100%;
  padding: 24px 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 50%, #f5f7fa 100%);
  background-size: 200% 200%;
  animation: gradientShift 15s ease infinite;
  min-height: calc(100vh - 64px);
  position: relative;
}

.commodity-list-page::before {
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

.page-header {
  text-align: center;
  margin-bottom: 32px;
  padding: 40px 0;
  position: relative;
  z-index: 1;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
}

.page-title {
  font-size: 36px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
}

.page-slogan {
  font-size: 16px;
  color: #666;
  margin: 0;
}

.filter-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  position: relative;
  z-index: 1;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
}

.filter-left {
  display: flex;
  align-items: center;
}

.filter-label {
  font-size: 14px;
  color: #666;
  margin-right: 8px;
}

.filter-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sort-buttons {
  display: flex;
  gap: 8px;
}

.sort-buttons .ant-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.product-count {
  font-size: 14px;
  color: #666;
}

.loading-container,
.empty-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.commodity-list-wrapper {
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

.commodity-list {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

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

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 32px;
  position: relative;
  z-index: 1;
  max-width: 1400px;
  margin-left: auto;
  margin-right: auto;
}

@media (max-width: 1200px) {
  .commodity-list {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .filter-section {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }

  .filter-right {
    width: 100%;
    justify-content: space-between;
  }

  .commodity-list {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }

  .commodity-image-wrapper {
    height: 160px;
  }
}

@media (max-width: 480px) {
  .commodity-list {
    grid-template-columns: 1fr;
  }
}
</style>
