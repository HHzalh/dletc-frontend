<template>
  <div class="carousel-container">
    <a-carousel
      ref="carouselRef"
      :autoplay="true"
      :autoplay-speed="5000"
      :dots="true"
      :effect="'fade'"
      class="home-carousel"
    >
      <div
        v-for="(item, index) in carouselItems"
        :key="index"
        class="carousel-item"
        @click="handleCarouselClick(item)"
      >
        <div class="carousel-image-wrapper">
          <img :alt="item.title" :src="item.imageUrl" class="carousel-image" />
          <div class="carousel-overlay">
            <h2 class="carousel-title">{{ item.title }}</h2>
            <p v-if="item.subtitle" class="carousel-subtitle">{{ item.subtitle }}</p>
          </div>
        </div>
      </div>
    </a-carousel>
    <!-- 左右导航箭头 -->
    <div class="carousel-nav prev" @click="prevSlide">
      <LeftOutlined />
    </div>
    <div class="carousel-nav next" @click="nextSlide">
      <RightOutlined />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { LeftOutlined, RightOutlined } from '@ant-design/icons-vue'

const carouselRef = ref()

// 轮播图数据接口（预留）
interface CarouselItemData {
  id: number
  imageUrl: string
  title: string
  subtitle?: string
  linkUrl?: string
}

// 轮播图数据（暂时使用死数据）
const carouselItems = ref<CarouselItemData[]>([
  {
    id: 1,
    imageUrl: 'https://picsum.photos/1400/550?random=1',
    title: '精美创意花盒',
    subtitle: '19枝进口红玫瑰礼盒',
    linkUrl: '#',
  },
  {
    id: 2,
    imageUrl: 'https://picsum.photos/1400/550?random=2',
    title: '爱情鲜花',
    subtitle: '新鲜花材，最快1-3小时送达',
    linkUrl: '#',
  },
  {
    id: 3,
    imageUrl: 'https://picsum.photos/1400/550?random=3',
    title: '经典星座永生玫瑰礼盒',
    subtitle: '299元起',
    linkUrl: '#',
  },
  {
    id: 4,
    imageUrl: 'https://picsum.photos/1400/550?random=4',
    title: '见证真爱',
    subtitle: '用玫瑰见证你我的爱情',
    linkUrl: '#',
  },
  {
    id: 5,
    imageUrl: 'https://picsum.photos/1400/550?random=5',
    title: '精美花艺',
    subtitle: '每一束都是精心制作',
    linkUrl: '#',
  },
])

// 处理轮播图点击事件
const handleCarouselClick = (item: CarouselItemData) => {
  if (item.linkUrl && item.linkUrl !== '#') {
    // TODO: 后续接入真实接口后，使用 router.push 或 window.location.href
    // router.push(item.linkUrl)
    console.log('跳转到:', item.linkUrl)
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

// 加载轮播图数据（预留接口位置）
const loadCarouselData = async () => {
  // TODO: 后续接入真实接口
  // try {
  //   const res = await getCarouselList()
  //   if (res.data?.code === 0 && res.data?.data) {
  //     carouselItems.value = res.data.data
  //   }
  // } catch (error) {
  //   console.error('加载轮播图数据失败:', error)
  // }
}

onMounted(() => {
  loadCarouselData()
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
  object-fit: cover;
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
</style>
