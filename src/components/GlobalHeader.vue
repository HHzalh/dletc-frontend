<template>
  <a-layout-header class="header">
    <a-row :wrap="false">
      <!-- 左侧：Logo和标题 -->
      <a-col flex="200px">
        <RouterLink to="/">
          <div class="header-left">
            <img alt="Logo" class="logo" src="@/assets/logo.png" />
            <h1 class="site-title">鲜花商城-花叙</h1>
          </div>
        </RouterLink>
      </a-col>
      <!-- 中间：导航菜单 -->
      <a-col flex="auto">
        <a-menu
          v-model:selectedKeys="selectedKeys"
          :items="menuItems"
          mode="horizontal"
          @click="handleMenuClick"
        />
      </a-col>
      <!-- 右侧：用户操作区域 -->
      <a-col>
        <div class="user-login-status">
          <!-- 购物车按钮 -->
          <a-button
            type="text"
            class="cart-button"
            @click="handleCartClick"
          >
            <template #icon>
              <ShoppingCartOutlined />
            </template>
            购物车
          </a-button>
          
          <div v-if="loginUserStore.loginUser.userId">
            <a-dropdown>
              <a-space>
                <a-avatar :src="loginUserStore.loginUser.avatar" />
                {{ loginUserStore.loginUser.username ?? '未命名' }}
              </a-space>
              <template #overlay>
                <a-menu>
                  <a-menu-item @click="router.push('/user/profile')">
                    <UserOutlined />
                    个人中心
                  </a-menu-item>
                  <a-menu-item @click="router.push('/user/orders')">
                    <OrderedListOutlined />
                    个人订单
                  </a-menu-item>
                  <a-menu-item @click="doLogout">
                    <LogoutOutlined />
                    退出登录
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </div>

          <div v-else>
            <a-button href="/user/login" type="primary">
              <template #icon>
                <LoginOutlined />
              </template>
              登录
            </a-button>
          </div>
        </div>
      </a-col>
    </a-row>
  </a-layout-header>
</template>

<script lang="ts" setup>
import { computed, h, inject, ref } from 'vue'
import { useRouter } from 'vue-router'
import { type MenuProps, message } from 'ant-design-vue'
import { useLoginUserStore } from '@/stores/loginUser'
import { userLogout } from '@/api/userController'
import {
  AppstoreOutlined,
  FolderOutlined,
  HomeOutlined,
  LoginOutlined,
  LogoutOutlined,
  MailOutlined,
  OrderedListOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons-vue'

const loginUserStore = useLoginUserStore()
const router = useRouter()

// 注入购物车面板控制方法
const cartPanel = inject<{
  open: () => void
  close: () => void
}>('cartPanel')

// 处理购物车点击
const handleCartClick = () => {
  if (cartPanel) {
    cartPanel.open()
  }
}
// 当前选中菜单
const selectedKeys = ref<string[]>(['/'])
// 监听路由变化，更新当前选中菜单
router.afterEach((to, from, next) => {
  selectedKeys.value = [to.path]
})

// 菜单配置项
const originItems = [
  {
    key: '/',
    icon: () => h(HomeOutlined),
    label: '主页',
    title: '主页',
  },
  {
    key: '/admin/userManage',
    icon: () => h(TeamOutlined),
    label: '用户管理',
    title: '用户管理',
  },
  {
    key: '/admin/commodityManage',
    icon: () => h(AppstoreOutlined),
    label: '商品管理',
    title: '商品管理',
  },
  {
    key: '/admin/commodityCategoryManage',
    icon: () => h(FolderOutlined),
    label: '商品分类管理',
    title: '商品分类管理',
  },
  {
    key: '/admin/orderManage',
    icon: () => h(OrderedListOutlined),
    label: '订单管理',
    title: '订单管理',
  },
  {
    key: 'others',
    icon: () => h(MailOutlined),
    label: h('a', { href: 'https://www.gitee.com/hhzalh', target: '_blank' }, '联系作者'),
    title: '联系作者',
  },
]

// 过滤菜单项
const filterMenus = (menus = [] as MenuProps['items']) => {
  return menus?.filter((menu) => {
    const menuKey = menu?.key as string
    if (menuKey?.startsWith('/admin')) {
      const loginUser = loginUserStore.loginUser
      // role: 0-普通用户, 1-管理员
      if (!loginUser || loginUser.role !== 1) {
        return false
      }
    }
    return true
  })
}

// 展示在菜单的路由数组
const menuItems = computed<MenuProps['items']>(() => filterMenus(originItems))

// 处理菜单点击
const handleMenuClick: MenuProps['onClick'] = (e) => {
  const key = e.key as string
  selectedKeys.value = [key]
  // 跳转到对应页面
  if (key.startsWith('/')) {
    router.push(key)
  }
}

// 退出登录
const doLogout = async () => {
  const res = await userLogout()
  if (res.data.code === 0) {
    loginUserStore.setLoginUser({
      username: '未登录',
    })
    message.success('退出登录成功')
    await router.push('/user/login')
  } else {
    message.error('退出登录失败，' + res.data.message)
  }
}
</script>

<style scoped>
.header {
  background: #fff;
  padding: 0 24px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  height: 48px;
  width: 48px;
}

.site-title {
  margin: 0;
  font-size: 18px;
  color: #1890ff;
}

.ant-menu-horizontal {
  border-bottom: none !important;
}

.user-login-status {
  display: flex;
  align-items: center;
  gap: 16px;
}

.cart-button {
  color: #ff6b9d;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
}

.cart-button:hover {
  color: #ff8fab;
  background-color: rgba(255, 107, 157, 0.1);
}
</style>
