<template>
  <div id="commodityCategoryManagePage">
    <!-- 搜索表单 -->
    <a-form :model="searchParams" layout="inline" @finish="doSearch">
      <a-form-item label="分类名称">
        <a-input v-model:value="searchParams.name" placeholder="输入分类名称" />
      </a-form-item>
      <a-form-item>
        <a-button html-type="submit" type="primary">搜索</a-button>
      </a-form-item>
    </a-form>
    <!-- 新增按钮 -->
    <div style="margin: 16px 0">
      <a-button type="primary" @click="showAddModal">新增分类</a-button>
    </div>
    <a-divider />
    <!-- 表格 -->
    <a-table
      :columns="columns"
      :data-source="filteredData"
      :pagination="pagination"
      :scroll="{ x: 1000 }"
      @change="doTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'id'">
          {{ record.id }}
        </template>
        <template v-else-if="column.dataIndex === 'parentId'">
          <span v-if="record.parentId === 0">一级分类</span>
          <span v-else>{{ getCategoryName(record.parentId) }}</span>
        </template>
        <template v-else-if="column.dataIndex === 'createTime'">
          {{ dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a-button type="link" @click="showEditModal(record)">修改</a-button>
            <a-button danger type="link" @click="doDelete(record.id)">删除</a-button>
          </a-space>
        </template>
      </template>
    </a-table>

    <!-- 新增/修改分类弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="modalTitle"
      :width="600"
      @cancel="handleCancel"
      @ok="handleSubmit"
    >
      <a-form :label-col="{ span: 6 }" :model="formState" :wrapper-col="{ span: 18 }">
        <a-form-item :rules="[{ required: true, message: '请输入分类名称' }]" label="分类名称">
          <a-input v-model:value="formState.name" placeholder="请输入分类名称" />
        </a-form-item>
        <a-form-item :rules="[{ required: true, message: '请选择父级分类' }]" label="父级分类">
          <a-select v-model:value="formState.parentId" placeholder="请选择父级分类">
            <a-select-option :value="0">一级分类</a-select-option>
            <a-select-option
              v-for="category in firstLevelCategories"
              :key="category.id"
              :value="category.id"
            >
              {{ category.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>
<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue'
import {
  add,
  deleteUsingPost,
  listAll,
  listFirstLevelCategories,
  update1,
} from '@/api/commodityCategoryController.ts'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'

const columns = [
  {
    title: '分类ID',
    dataIndex: 'id',
    width: 150,
    fixed: 'left',
  },
  {
    title: '分类名称',
    dataIndex: 'name',
    width: 200,
  },
  {
    title: '父级分类',
    dataIndex: 'parentId',
    width: 200,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
    fixed: 'right',
  },
]

// 数据
const data = ref<API.CommodityCategory[]>([])
const total = ref(0)
const firstLevelCategories = ref<API.CommodityCategory[]>([])

// 搜索条件
const searchParams = reactive<{
  name?: string
  pageNum: number
  pageSize: number
}>({
  name: undefined,
  pageNum: 1,
  pageSize: 10,
})

// 弹窗相关
const modalVisible = ref(false)
const modalTitle = ref('新增分类')

// 表单数据
const formState = reactive<API.AddCmmodityCategoryRequest & { id?: number }>({
  id: undefined,
  name: '',
  parentId: 0,
})

// 获取分类名称
const getCategoryName = (id: number | undefined) => {
  if (!id) return '-'
  const category = data.value.find((item) => item.id === id)
  return category?.name || `ID: ${id}`
}

// 过滤后的数据
const filteredData = computed(() => {
  let result = data.value
  if (searchParams.name) {
    result = result.filter((item) => item.name?.includes(searchParams.name || ''))
  }
  total.value = result.length
  // 前端分页
  const start = (searchParams.pageNum - 1) * searchParams.pageSize
  const end = start + searchParams.pageSize
  return result.slice(start, end)
})

// 获取一级分类列表
const fetchFirstLevelCategories = async () => {
  const res = await listFirstLevelCategories()
  if (res.data.code === 0 && res.data.data) {
    firstLevelCategories.value = res.data.data ?? []
  }
}

// 获取数据
const fetchData = async () => {
  const res = await listAll()
  if (res.data.code === 0 && res.data.data) {
    data.value = res.data.data ?? []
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
}

// 搜索
const doSearch = () => {
  searchParams.pageNum = 1
}

// 显示新增弹窗
const showAddModal = () => {
  modalTitle.value = '新增分类'
  Object.assign(formState, {
    id: undefined,
    name: '',
    parentId: 0,
  })
  modalVisible.value = true
}

// 显示修改弹窗
const showEditModal = (record: API.CommodityCategory) => {
  modalTitle.value = '修改分类'
  Object.assign(formState, {
    id: record.id,
    name: record.name || '',
    parentId: record.parentId ?? 0,
  })
  modalVisible.value = true
}

// 提交表单
const handleSubmit = async () => {
  if (!formState.name) {
    message.warning('请输入分类名称')
    return
  }
  if (formState.parentId === undefined) {
    message.warning('请选择父级分类')
    return
  }

  try {
    if (formState.id) {
      // 修改分类
      const updateData: API.CommodityCategoryUpdateRequest = {
        id: formState.id,
        name: formState.name,
        parentId: formState.parentId,
      }
      const res = await update1(updateData)
      if (res.data.code === 0) {
        message.success('修改成功')
        modalVisible.value = false
        fetchData()
        fetchFirstLevelCategories()
      } else {
        message.error('修改失败，' + (res.data.message || '未知错误'))
      }
    } else {
      // 新增分类
      const addData: API.AddCmmodityCategoryRequest = {
        name: formState.name,
        parentId: formState.parentId,
      }
      const res = await add(addData)
      if (res.data.code === 0) {
        message.success('新增成功')
        modalVisible.value = false
        fetchData()
        fetchFirstLevelCategories()
      } else {
        message.error('新增失败，' + (res.data.message || '未知错误'))
      }
    }
  } catch (error) {
    message.error('操作失败，请重试')
  }
}

// 取消
const handleCancel = () => {
  modalVisible.value = false
  Object.assign(formState, {
    id: undefined,
    name: '',
    parentId: 0,
  })
}

// 删除数据
const doDelete = async (id: number | undefined) => {
  if (!id) {
    message.warning('分类ID不能为空')
    return
  }
  const res = await deleteUsingPost({ id })
  if (res.data.code === 0) {
    message.success('删除成功')
    fetchData()
    fetchFirstLevelCategories()
  } else {
    message.error('删除失败，' + (res.data.message || '未知错误'))
  }
}

// 页面加载时请求一次
onMounted(() => {
  fetchFirstLevelCategories()
  fetchData()
})
</script>

<style>
#commodityCategoryManagePage {
  padding: 24px;
  background: white;
  margin-top: 16px;
}
</style>
