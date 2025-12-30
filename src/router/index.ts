import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import UserLoginPage from '@/pages/user/UserLoginPage.vue'
import UserRegisterPage from '@/pages/user/UserRegisterPage.vue'
import UserFindPasswordPage from '@/pages/user/UserFindPasswordPage.vue'
import UserManagePage from '@/pages/admin/UserManagePage.vue'
import CommodityManagePage from '@/pages/admin/CommodityManagePage.vue'
import CommodityCategoryManagePage from '@/pages/admin/CommodityCategoryManagePage.vue'
import OrderManagePage from '@/pages/admin/OrderManagePage.vue'
import UserProfilePage from '@/pages/user/UserProfilePage.vue'
import PaymentPage from '@/pages/user/PaymentPage.vue'
import UserOrderPage from '@/pages/user/UserOrderPage.vue'
import CommodityListPage from '@/pages/CommodityListPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: '主页',
      component: HomePage,
    },
    {
      path: '/user/login',
      name: '用户登录',
      component: UserLoginPage,
    },
    {
      path: '/user/register',
      name: '用户注册',
      component: UserRegisterPage,
    },
    {
      path: '/user/find-password',
      name: '找回密码',
      component: UserFindPasswordPage,
    },
    {
      path: '/admin/userManage',
      name: '用户管理',
      component: UserManagePage,
    },
    {
      path: '/admin/commodityManage',
      name: '商品管理',
      component: CommodityManagePage,
    },
    {
      path: '/admin/commodityCategoryManage',
      name: '商品分类管理',
      component: CommodityCategoryManagePage,
    },
    {
      path: '/admin/orderManage',
      name: '订单管理',
      component: OrderManagePage,
    },
    {
      path: '/user/profile',
      name: '个人中心',
      component: UserProfilePage,
    },
    {
      path: '/user/payment',
      name: '支付',
      component: PaymentPage,
    },
    {
      path: '/user/orders',
      name: '个人订单',
      component: UserOrderPage,
    },
    {
      path: '/commodities',
      name: '全部鲜花',
      component: CommodityListPage,
    },
  ],
})

export default router
