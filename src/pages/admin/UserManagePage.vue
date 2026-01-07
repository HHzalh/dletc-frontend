<template>
  <div id="userManagePage">
    <!-- 搜索表单 -->
    <a-form :model="searchParams" layout="inline" @finish="doSearch">
      <a-form-item label="手机号">
        <a-input v-model:value="searchParams.phone" placeholder="输入手机号" />
      </a-form-item>
      <a-form-item label="用户名">
        <a-input v-model:value="searchParams.username" placeholder="输入用户名" />
      </a-form-item>
      <a-form-item>
        <a-button html-type="submit" type="primary">搜索</a-button>
      </a-form-item>
    </a-form>
    <a-divider />
    <!-- 表格 -->
    <a-table
      :columns="columns"
      :data-source="data"
      :pagination="pagination"
      :scroll="{ x: 1200 }"
      @change="doTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'userId'">
          {{ record.userId }}
        </template>
        <template v-else-if="column.dataIndex === 'avatar'">
          <a-image v-if="record.avatar" :preview="true" :src="record.avatar" :width="50" />
          <a-avatar v-else :size="50">{{ record.username?.charAt(0) || 'U' }}</a-avatar>
        </template>
        <template v-else-if="column.dataIndex === 'address'">
          <span :title="record.address">
            {{
              record.address && record.address.length > 12
                ? record.address.substring(0, 12) + '...'
                : record.address
            }}
          </span>
        </template>
        <template v-else-if="column.dataIndex === 'role'">
          <div v-if="record.role === 1">
            <a-tag color="green">管理员</a-tag>
          </div>
          <div v-else>
            <a-tag color="blue">普通用户</a-tag>
          </div>
        </template>
        <template v-else-if="column.dataIndex === 'createTime'">
          {{ dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a-button type="link" @click="showEditModal(record)">修改</a-button>
            <a-button danger type="link" @click="doDelete(record.userId)">删除</a-button>
          </a-space>
        </template>
      </template>
    </a-table>
    <!-- 修改用户信息弹窗（仅手机号、地址、角色） -->
    <a-modal
      v-model:open="modalVisible"
      title="修改用户信息"
      @cancel="handleCancel"
      @ok="handleSubmit"
    >
      <a-form :label-col="{ span: 6 }" :model="formState" :wrapper-col="{ span: 18 }">
        <a-form-item label="用户ID">
          <a-input :value="formState.userId" disabled />
        </a-form-item>
        <a-form-item :rules="[{ required: true, message: '请输入手机号' }]" label="手机号">
          <a-input v-model:value="formState.phone" placeholder="请输入手机号" />
        </a-form-item>
        <a-form-item label="地址">
          <a-input v-model:value="formState.address" placeholder="请输入地址" />
        </a-form-item>
        <a-form-item :rules="[{ required: true, message: '请选择用户角色' }]" label="用户角色">
          <a-select v-model:value="formState.role" placeholder="请选择角色">
            <a-select-option :value="1">管理员</a-select-option>
            <a-select-option :value="0">普通用户</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>
<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { deleteUser, listUserByPage, updateUser } from '@/api/userController'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'

const columns = [
  {
    title: 'id',
    dataIndex: 'userId',
    width: 250,
    fixed: 'left',
  },
  {
    title: '手机号',
    dataIndex: 'phone',
    width: 150,
  },
  {
    title: '用户名',
    dataIndex: 'username',
    width: 150,
  },
  {
    title: '头像',
    dataIndex: 'avatar',
    width: 100,
  },
  {
    title: '地址',
    dataIndex: 'address',
    width: 200,
  },
  {
    title: '用户角色',
    dataIndex: 'role',
    width: 120,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 100,
    fixed: 'right',
  },
]

// 数据
const data = ref<API.UserVO[]>([])
const total = ref(0)

// 弹窗与表单
const modalVisible = ref(false)
const formState = reactive<Partial<API.UserUpdateRequest>>({
  userId: undefined,
  phone: '',
  address: '',
  role: undefined,
})

// 搜索条件
const searchParams = reactive<API.UserQueryRequest>({
  pageNum: 1,
  pageSize: 10,
})

// 获取数据
const fetchData = async () => {
  const res = await listUserByPage({
    ...searchParams,
  })
  if (res.data.code === 0 && res.data.data) {
    data.value = res.data.data.records ?? []
    total.value = res.data.data.total ?? 0
  } else {
    message.error('获取数据失败，' + (res.data.message || '未知错误'))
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

// 获取数据
const doSearch = () => {
  // 重置页码
  searchParams.pageNum = 1
  fetchData()
}

// 删除数据
const doDelete = async (userId: string) => {
  if (!userId) {
    message.warning('用户ID不能为空')
    return
  }
  const res = await deleteUser({ id: userId })
  if (res.data.code === 0) {
    message.success('删除成功')
    // 刷新数据
    fetchData()
  } else {
    message.error('删除失败，' + (res.data.message || '未知错误'))
  }
}

// 显示修改弹窗
const showEditModal = (record: API.UserVO) => {
  Object.assign(formState, {
    userId: record.userId,
    phone: record.phone,
    address: record.address,
    role: record.role,
  })
  modalVisible.value = true
}

// 取消修改
const handleCancel = () => {
  modalVisible.value = false
  Object.assign(formState, {
    userId: undefined,
    phone: '',
    address: '',
    role: undefined,
  })
}

// 提交修改（仅手机号、地址、角色）
const handleSubmit = async () => {
  if (!formState.userId) {
    message.warning('用户ID不能为空')
    return
  }
  if (!formState.phone) {
    message.warning('请输入手机号')
    return
  }
  if (formState.role === undefined || formState.role === null) {
    message.warning('请选择用户角色')
    return
  }
  const updateData: API.UserUpdateRequest = {
    userId: formState.userId,
    phone: formState.phone,
    address: formState.address,
    role: formState.role,
  }
  const res = await updateUser(updateData)
  if (res.data.code === 0) {
    message.success('修改成功')
    modalVisible.value = false
    fetchData()
  } else {
    message.error('修改失败，' + (res.data.message || '未知错误'))
  }
}

// 页面加载时请求一次
onMounted(() => {
  fetchData()
})
</script>

<style>
#userManagePage {
  padding: 24px;
  background: white;
  margin-top: 16px;
}
</style>
