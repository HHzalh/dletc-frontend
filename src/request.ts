import axios from 'axios'
import { message } from 'ant-design-vue'

// 创建 Axios 实例
const myAxios = axios.create({
  baseURL: '/api', // 使用相对路径，通过 Vite 代理转发
  timeout: 60000,
  withCredentials: true, // 确保发送 cookie
})

// 全局请求拦截器
myAxios.interceptors.request.use(
  function (config) {
    // Do something before request is sent
    return config
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error)
  },
)

// 全局响应拦截器
myAxios.interceptors.response.use(
  function (response) {
    const { data } = response
    // 未登录
    if (data.code === 40100) {
      const currentPath = window.location.pathname
      // 不需要登录态的页面：主页、登录、注册、找回密码
      const publicPaths = ['/', '/user/login', '/user/register', '/user/find-password']
      const isPublicPath = publicPaths.includes(currentPath)
      const responseURL = response.request?.responseURL || response.config?.url || ''

      // 不是获取用户信息的请求，并且不在公开页面，并且用户目前不是已经在用户登录页面，则跳转到登录页面
      if (
        !responseURL.includes('user/get/login') &&
        !isPublicPath &&
        !currentPath.includes('/user/login')
      ) {
        // 避免重复跳转：如果已经在跳转过程中，不再重复跳转
        if (!sessionStorage.getItem('redirecting')) {
          sessionStorage.setItem('redirecting', 'true')
          message.warning('请先登录')
          window.location.href = `/user/login?redirect=${encodeURIComponent(window.location.href)}`
        }
      }
    }
    return response
  },
  function (error) {
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    // Do something with response error
    return Promise.reject(error)
  },
)

export default myAxios
