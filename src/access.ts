import { useLoginUserStore } from '@/stores/loginUser'
import { message } from 'ant-design-vue'
import router from '@/router'

/**
 * 权限校验
 * 只对管理员页面进行登录态和权限校验
 * 其他页面（包括主页、登录、注册、找回密码等）都不进行拦截
 */
router.beforeEach(async (to, from, next) => {
  const toUrl = to.fullPath

  // 只对管理员页面进行登录态和权限校验
  if (toUrl.startsWith('/admin')) {
    const loginUserStore = useLoginUserStore()
    // 尝试获取登录用户信息
    try {
      await loginUserStore.fetchLoginUser()
      const loginUser = loginUserStore.loginUser
      // role: 0-普通用户, 1-管理员
      if (!loginUser || !loginUser.userId || loginUser.role !== 1) {
        message.error('没有权限，请先登录管理员账号')
        next(`/user/login?redirect=${to.fullPath}`)
        return
      }
    } catch (error) {
      // 获取登录用户失败，说明未登录
      message.error('请先登录')
      next(`/user/login?redirect=${to.fullPath}`)
      return
    }
  }

  // 其他页面都不拦截，包括主页、找回密码等
  next()
})
