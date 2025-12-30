<template>
  <div id="orderManagePage">
    <!-- 搜索表单 -->
    <a-form :model="searchParams" layout="inline" @finish="doSearch">
      <a-form-item label="订单ID">
        <a-input-number
          v-model:value="searchParams.orderId"
          :min="1"
          placeholder="输入订单ID"
          style="width: 150px"
        />
      </a-form-item>
      <a-form-item label="用户ID">
        <a-input
          v-model:value="searchParams.userId"
          placeholder="输入用户ID"
          style="width: 150px"
        />
      </a-form-item>
      <a-form-item label="订单状态">
        <a-select
          v-model:value="searchParams.orderStatus"
          allow-clear
          placeholder="选择状态"
          style="width: 150px"
        >
          <a-select-option :value="0">待支付</a-select-option>
          <a-select-option :value="1">待发货</a-select-option>
          <a-select-option :value="2">已发货</a-select-option>
          <a-select-option :value="3">已完成</a-select-option>
          <a-select-option :value="4">已取消</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="最小金额">
        <a-input-number
          v-model:value="searchParams.minPrice"
          :min="0"
          :precision="2"
          placeholder="最小金额"
          style="width: 150px"
        />
      </a-form-item>
      <a-form-item label="最大金额">
        <a-input-number
          v-model:value="searchParams.maxPrice"
          :min="0"
          :precision="2"
          placeholder="最大金额"
          style="width: 150px"
        />
      </a-form-item>
      <a-form-item label="开始时间">
        <a-date-picker
          v-model:value="beginTime"
          format="YYYY-MM-DD"
          placeholder="选择开始时间"
          style="width: 150px"
          @change="handleBeginTimeChange"
        />
      </a-form-item>
      <a-form-item label="结束时间">
        <a-date-picker
          v-model:value="endTime"
          format="YYYY-MM-DD"
          placeholder="选择结束时间"
          style="width: 150px"
          @change="handleEndTimeChange"
        />
      </a-form-item>
      <a-form-item>
        <a-button html-type="submit" type="primary">搜索</a-button>
        <a-button style="margin-left: 8px" @click="resetSearch">重置</a-button>
      </a-form-item>
    </a-form>
    <a-divider />
    <!-- 表格 -->
    <a-table
      :columns="columns"
      :data-source="data"
      :pagination="pagination"
      :scroll="{ x: 1800 }"
      @change="doTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'orderId'">
          {{ record.orderId }}
        </template>
        <template v-else-if="column.dataIndex === 'userId'">
          {{ record.userId }}
        </template>
        <template v-else-if="column.dataIndex === 'userName'">
          {{ record.userName || '-' }}
        </template>
        <template v-else-if="column.dataIndex === 'payAmount'">
          ¥{{ record.payAmount?.toFixed(2) || '0.00' }}
        </template>
        <template v-else-if="column.dataIndex === 'orderStatus'">
          <a-tag v-if="record.orderStatus === 0" color="orange">待支付</a-tag>
          <a-tag v-else-if="record.orderStatus === 1" color="blue">待发货</a-tag>
          <a-tag v-else-if="record.orderStatus === 2" color="cyan">已发货</a-tag>
          <a-tag v-else-if="record.orderStatus === 3" color="green">已完成</a-tag>
          <a-tag v-else-if="record.orderStatus === 4" color="red">已取消</a-tag>
          <a-tag v-else color="default">未知状态</a-tag>
        </template>
        <template v-else-if="column.dataIndex === 'payType'">
          <span v-if="record.payType === 0">未支付</span>
          <span v-else-if="record.payType === 1">支付宝</span>
          <span v-else-if="record.payType === 2">微信</span>
          <span v-else>-</span>
        </template>
        <template v-else-if="column.dataIndex === 'address'">
          <span :title="record.address">
            {{
              record.address && record.address.length > 20
                ? record.address.substring(0, 20) + '...'
                : record.address || '-'
            }}
          </span>
        </template>
        <template v-else-if="column.dataIndex === 'createTime'">
          {{ record.createTime ? dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}
        </template>
        <template v-else-if="column.dataIndex === 'payTime'">
          {{ record.payTime ? dayjs(record.payTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}
        </template>
        <template v-else-if="column.dataIndex === 'deliveryTime'">
          {{ record.deliveryTime ? dayjs(record.deliveryTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}
        </template>
        <template v-else-if="column.dataIndex === 'completeTime'">
          {{ record.completeTime ? dayjs(record.completeTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a-button type="link" @click="showDetailModal(record.orderId)">
              <template #icon>
                <EyeOutlined />
              </template>
              详情
            </a-button>
            <a-button
              v-if="record.orderStatus === 1"
              type="link"
              @click="handleDelivery(record.orderId)"
            >
              <template #icon>
                <SendOutlined />
              </template>
              发货
            </a-button>
            <a-button
              v-if="record.orderStatus === 2"
              type="link"
              @click="handleComplete(record.orderId)"
            >
              <template #icon>
                <CheckCircleOutlined />
              </template>
              完成
            </a-button>
            <a-button
              v-if="record.orderStatus === 0 || record.orderStatus === 1"
              danger
              type="link"
              @click="handleCancel(record.orderId)"
            >
              <template #icon>
                <CloseCircleOutlined />
              </template>
              取消
            </a-button>
          </a-space>
        </template>
      </template>
    </a-table>

    <!-- 订单详情弹窗 -->
    <a-modal v-model:open="detailVisible" :footer="null" :width="900" title="订单详情">
      <a-descriptions v-if="detailData" :column="2" bordered>
        <a-descriptions-item label="订单ID">{{ detailData.orderId }}</a-descriptions-item>
        <a-descriptions-item label="用户ID">{{ detailData.userId }}</a-descriptions-item>
        <a-descriptions-item label="用户名">{{ detailData.userName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="订单状态">
          <a-tag v-if="detailData.orderStatus === 0" color="orange">待支付</a-tag>
          <a-tag v-else-if="detailData.orderStatus === 1" color="blue">待发货</a-tag>
          <a-tag v-else-if="detailData.orderStatus === 2" color="cyan">已发货</a-tag>
          <a-tag v-else-if="detailData.orderStatus === 3" color="green">已完成</a-tag>
          <a-tag v-else-if="detailData.orderStatus === 4" color="red">已取消</a-tag>
          <a-tag v-else color="default">未知状态</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="支付金额"
          >¥{{ detailData.payAmount?.toFixed(2) || '0.00' }}
        </a-descriptions-item>
        <a-descriptions-item label="支付方式">
          <span v-if="detailData.payType === 0" class="pay-type-item">
            <CloseCircleOutlined class="pay-icon unpaid-icon" />
            未支付
          </span>
          <span v-else-if="detailData.payType === 1" class="pay-type-item">
            <AlipayOutlined class="pay-icon alipay-icon" />
            支付宝
          </span>
          <span v-else-if="detailData.payType === 2" class="pay-type-item">
            <WechatOutlined class="pay-icon wechat-icon" />
            微信
          </span>
          <span v-else>-</span>
        </a-descriptions-item>
        <a-descriptions-item :span="2" label="收货地址"
          >{{ detailData.address || '-' }}
        </a-descriptions-item>
        <a-descriptions-item :span="2" label="备注"
          >{{ detailData.remark || '-' }}
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">
          {{
            detailData.createTime ? dayjs(detailData.createTime).format('YYYY-MM-DD HH:mm:ss') : '-'
          }}
        </a-descriptions-item>
        <a-descriptions-item label="支付时间">
          {{ detailData.payTime ? dayjs(detailData.payTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}
        </a-descriptions-item>
        <a-descriptions-item label="发货时间">
          {{
            detailData.deliveryTime
              ? dayjs(detailData.deliveryTime).format('YYYY-MM-DD HH:mm:ss')
              : '-'
          }}
        </a-descriptions-item>
        <a-descriptions-item label="完成时间">
          {{
            detailData.completeTime
              ? dayjs(detailData.completeTime).format('YYYY-MM-DD HH:mm:ss')
              : '-'
          }}
        </a-descriptions-item>
        <a-descriptions-item v-if="detailData.refundTime" label="退款时间">
          {{ dayjs(detailData.refundTime).format('YYYY-MM-DD HH:mm:ss') }}
        </a-descriptions-item>
        <a-descriptions-item label="更新时间">
          {{
            detailData.updateTime ? dayjs(detailData.updateTime).format('YYYY-MM-DD HH:mm:ss') : '-'
          }}
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>
<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { complete, delivery, forcedCancel, pageAll } from '@/api/adminOrderController'
import { detail } from '@/api/userOrderController'
import { message, Modal } from 'ant-design-vue'
import {
  AlipayOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  SendOutlined,
  WechatOutlined,
} from '@ant-design/icons-vue'
import dayjs, { type Dayjs } from 'dayjs'

const columns = [
  {
    title: '订单ID',
    dataIndex: 'orderId',
    width: 120,
    fixed: 'left',
  },
  {
    title: '用户ID',
    dataIndex: 'userId',
    width: 120,
  },
  {
    title: '用户名',
    dataIndex: 'userName',
    width: 120,
  },
  {
    title: '支付金额',
    dataIndex: 'payAmount',
    width: 120,
  },
  {
    title: '订单状态',
    dataIndex: 'orderStatus',
    width: 100,
  },
  {
    title: '支付方式',
    dataIndex: 'payType',
    width: 100,
  },
  {
    title: '收货地址',
    dataIndex: 'address',
    width: 200,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    width: 180,
  },
  {
    title: '支付时间',
    dataIndex: 'payTime',
    width: 180,
  },
  {
    title: '发货时间',
    dataIndex: 'deliveryTime',
    width: 180,
  },
  {
    title: '完成时间',
    dataIndex: 'completeTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 200,
    fixed: 'right',
  },
]

// 数据
const data = ref<API.Order[]>([])
const total = ref(0)

// 搜索条件
const searchParams = reactive<API.OrderQueryRequest>({
  pageNum: 1,
  pageSize: 10,
})

// 时间选择器值
const beginTime = ref<Dayjs | null>(null)
const endTime = ref<Dayjs | null>(null)

// 弹窗相关
const detailVisible = ref(false)
const detailData = ref<API.Order | null>(null)

// 获取数据
const fetchData = async () => {
  // 构建请求参数
  const requestParams: API.OrderQueryRequest = {
    pageNum: searchParams.pageNum ?? 1,
    pageSize: searchParams.pageSize ?? 10,
  }

  // 添加搜索条件
  if (searchParams.orderId) requestParams.orderId = searchParams.orderId
  if (searchParams.userId) requestParams.userId = searchParams.userId
  if (searchParams.orderStatus !== undefined && searchParams.orderStatus !== null) {
    requestParams.orderStatus = searchParams.orderStatus
  }
  if (searchParams.minPrice !== undefined && searchParams.minPrice !== null) {
    requestParams.minPrice = searchParams.minPrice
  }
  if (searchParams.maxPrice !== undefined && searchParams.maxPrice !== null) {
    requestParams.maxPrice = searchParams.maxPrice
  }
  if (searchParams.beginTime) requestParams.beginTime = searchParams.beginTime
  if (searchParams.endTime) requestParams.endTime = searchParams.endTime

  try {
    const res = await pageAll(requestParams)
    if (res.data.code === 0 && res.data.data) {
      data.value = res.data.data.records ?? []
      total.value = res.data.data.total ?? 0
    } else {
      message.error('获取数据失败，' + (res.data.message || '未知错误'))
    }
  } catch (error) {
    message.error('获取数据失败，请重试')
  }
}

// 分页参数
const pagination = computed(() => {
  return {
    current: searchParams.pageNum ?? 1,
    pageSize: searchParams.pageSize ?? 10,
    total: total.value,
    showSizeChanger: true,
    showTotal: (total: number) => `共 ${total} 条`,
  }
})

// 表格变化处理
const doTableChange = (page: any) => {
  searchParams.pageNum = page.current
  searchParams.pageSize = page.pageSize
  fetchData()
}

// 处理开始时间变化：拼接为当天 00:00:00（后端期待空格分隔）
const handleBeginTimeChange = (date: Dayjs | null) => {
  if (date) {
    // 后端 LocalDateTime 反序列化报 T 无法解析，改为空格分隔
    searchParams.beginTime = date.format('YYYY-MM-DD') + ' 00:00:00'
  } else {
    searchParams.beginTime = undefined
  }
}

// 处理结束时间变化：拼接为当天 23:59:59（空格分隔，后端不支持毫秒）
const handleEndTimeChange = (date: Dayjs | null) => {
  if (date) {
    searchParams.endTime = date.format('YYYY-MM-DD') + ' 23:59:59'
  } else {
    searchParams.endTime = undefined
  }
}

// 搜索
const doSearch = () => {
  // 验证金额区间
  if (
    searchParams.minPrice !== undefined &&
    searchParams.minPrice !== null &&
    searchParams.maxPrice !== undefined &&
    searchParams.maxPrice !== null &&
    searchParams.minPrice > searchParams.maxPrice
  ) {
    message.warning('最小金额不能大于最大金额')
    return
  }
  // 验证时间区间
  if (
    searchParams.beginTime &&
    searchParams.endTime &&
    searchParams.beginTime > searchParams.endTime
  ) {
    message.warning('开始时间不能大于结束时间')
    return
  }
  searchParams.pageNum = 1
  fetchData()
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchParams, {
    pageNum: 1,
    pageSize: 10,
    orderId: undefined,
    userId: undefined,
    orderStatus: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    beginTime: undefined,
    endTime: undefined,
  })
  beginTime.value = null
  endTime.value = null
  fetchData()
}

// 显示详情弹窗
const showDetailModal = async (orderId: number | undefined) => {
  if (!orderId) {
    message.warning('订单ID不能为空')
    return
  }
  try {
    const res = await detail({ id: orderId })
    if (res.data.code === 0 && res.data.data) {
      detailData.value = res.data.data
      detailVisible.value = true
    } else {
      message.error('获取订单详情失败，' + (res.data.message || '未知错误'))
    }
  } catch (error) {
    message.error('获取订单详情失败，请重试')
  }
}

// 发货
const handleDelivery = async (orderId: number | undefined) => {
  if (!orderId) {
    message.warning('订单ID不能为空')
    return
  }
  Modal.confirm({
    title: '确认发货',
    content: `确定要发货订单 ${orderId} 吗？`,
    onOk: async () => {
      try {
        const res = await delivery({ orderId })
        if (res.data.code === 0) {
          message.success('发货成功')
          fetchData()
        } else {
          message.error('发货失败，' + (res.data.message || '未知错误'))
        }
      } catch (error) {
        message.error('发货失败，请重试')
      }
    },
  })
}

// 完成订单
const handleComplete = async (orderId: number | undefined) => {
  if (!orderId) {
    message.warning('订单ID不能为空')
    return
  }
  Modal.confirm({
    title: '确认完成',
    content: `确定要完成订单 ${orderId} 吗？`,
    onOk: async () => {
      try {
        const res = await complete({ orderId })
        if (res.data.code === 0) {
          message.success('订单已完成')
          fetchData()
        } else {
          message.error('操作失败，' + (res.data.message || '未知错误'))
        }
      } catch (error) {
        message.error('操作失败，请重试')
      }
    },
  })
}

// 取消订单
const handleCancel = async (orderId: number | undefined) => {
  if (!orderId) {
    message.warning('订单ID不能为空')
    return
  }
  Modal.confirm({
    title: '确认取消',
    content: `确定要取消订单 ${orderId} 吗？`,
    okType: 'danger',
    onOk: async () => {
      try {
        const res = await forcedCancel({ orderId })
        if (res.data.code === 0) {
          message.success('订单已取消')
          fetchData()
        } else {
          message.error('取消失败，' + (res.data.message || '未知错误'))
        }
      } catch (error) {
        message.error('取消失败，请重试')
      }
    },
  })
}

// 页面加载时请求一次
onMounted(() => {
  fetchData()
})
</script>

<style>
#orderManagePage {
  padding: 24px;
  background: white;
  margin-top: 16px;
}

/* 支付方式图标样式 */
.pay-type-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.pay-icon {
  font-size: 16px;
}

.wechat-icon {
  color: #07c160;
}

.alipay-icon {
  color: #1677ff;
}

.unpaid-icon {
  color: #999;
}
</style>
