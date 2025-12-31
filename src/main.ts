import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import Antd from 'ant-design-vue'
import { message } from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import '@/access'

// 配置 message 的 z-index，确保显示在购物车面板之上
message.config({
  top: '100px',
  duration: 3,
  maxCount: 3,
  rtl: false,
  prefixCls: 'ant-message',
})

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(Antd)

app.mount('#app')
