import { useLoginUserStore } from '@/stores/loginUser'
import { message } from 'ant-design-vue'
import router from '@/router'

/**
 * 权限校验
 * 对管理员页面和需要登录的页面进行登录态和权限校验
 * 其他页面（包括主页、登录、注册、找回密码等）都不进行拦截
 */
router.beforeEach(async (to, from, next) => {
  const toUrl = to.fullPath

  // 需要登录的页面路径
  const protectedPaths = ['/admin', '/user/payment', '/user/orders', '/user/profile']

  // 检查是否需要登录
  const needLogin = protectedPaths.some((path) => toUrl.startsWith(path))

  if (needLogin) {
    const loginUserStore = useLoginUserStore()
    // 尝试获取登录用户信息
    try {
      await loginUserStore.fetchLoginUser()
      const loginUser = loginUserStore.loginUser

      // 管理员页面需要管理员权限
      if (toUrl.startsWith('/admin')) {
        // role: 0-普通用户, 1-管理员
        if (!loginUser || !loginUser.userId || loginUser.role !== 1) {
          message.error('没有权限，请先登录管理员账号')
          next(`/user/login?redirect=${encodeURIComponent(to.fullPath)}`)
          return
        }
      } else {
        // 其他需要登录的页面，只需要登录即可
        if (!loginUser || !loginUser.userId) {
          message.warning('请先登录')
          next(`/user/login?redirect=${encodeURIComponent(to.fullPath)}`)
          return
        }
      }
    } catch (error) {
      // 获取登录用户失败，说明未登录
      message.warning('请先登录')
      next(`/user/login?redirect=${encodeURIComponent(to.fullPath)}`)
      return
    }
  }

  // 其他页面都不拦截，包括主页、找回密码等
  next()
})
