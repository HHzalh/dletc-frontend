import { computed, onUnmounted, ref } from 'vue'
import dayjs from 'dayjs'

/**
 * 订单支付倒计时组合式函数
 * @param createTime 订单创建时间
 * @param expireMinutes 过期时间（分钟），默认15分钟
 * @returns 倒计时相关数据和方法
 */
export function useOrderCountdown(createTime: string | undefined, expireMinutes = 15) {
  const remainingSeconds = ref<number>(0)
  const isExpired = ref(false)
  let timer: NodeJS.Timeout | null = null

  /**
   * 计算剩余时间（秒）
   */
  const calculateRemaining = () => {
    if (!createTime) {
      remainingSeconds.value = 0
      isExpired.value = true
      return
    }

    const create = dayjs(createTime)
    const expire = create.add(expireMinutes, 'minute')
    const now = dayjs()
    const diff = expire.diff(now, 'second')

    if (diff <= 0) {
      remainingSeconds.value = 0
      isExpired.value = true
    } else {
      remainingSeconds.value = diff
      isExpired.value = false
    }
  }

  /**
   * 格式化倒计时显示
   */
  const formattedTime = computed(() => {
    if (isExpired.value || remainingSeconds.value <= 0) {
      return '已过期'
    }

    const minutes = Math.floor(remainingSeconds.value / 60)
    const seconds = remainingSeconds.value % 60
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  })

  /**
   * 开始倒计时
   */
  const start = () => {
    calculateRemaining()
    
    // 如果已过期，不需要启动定时器
    if (isExpired.value) {
      return
    }

    // 清除旧的定时器
    if (timer) {
      clearInterval(timer)
    }

    // 每秒更新一次
    timer = setInterval(() => {
      calculateRemaining()
      
      // 如果倒计时结束，清除定时器
      if (isExpired.value) {
        stop()
      }
    }, 1000)
  }

  /**
   * 停止倒计时
   */
  const stop = () => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  /**
   * 重新计算（用于手动刷新）
   */
  const refresh = () => {
    calculateRemaining()
  }

  // 组件卸载时清理定时器
  onUnmounted(() => {
    stop()
  })

  return {
    remainingSeconds,
    isExpired,
    formattedTime,
    start,
    stop,
    refresh,
  }
}

