<template>
  <div id="commodityManagePage">
    <!-- 搜索表单 -->
    <a-form :model="searchParams" layout="inline" @finish="doSearch">
      <a-form-item label="商品名称">
        <a-input v-model:value="searchParams.name" placeholder="输入商品名称" />
      </a-form-item>
      <a-form-item label="商品ID">
        <a-input v-model:value="searchParams.id" placeholder="输入商品ID" />
      </a-form-item>
      <a-form-item label="分类名称">
        <a-select
          v-model:value="searchParams.categoryId"
          allow-clear
          placeholder="选择分类"
          style="width: 200px"
        >
          <a-select-option v-for="category in categoryList" :key="category.id" :value="category.id">
            {{ category.name }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="状态">
        <a-select v-model:value="searchParams.status" allow-clear placeholder="选择状态">
          <a-select-option :value="1">上架</a-select-option>
          <a-select-option :value="0">下架</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="最小价格">
        <a-input-number
          v-model:value="searchParams.minPrice"
          :min="0"
          :precision="2"
          placeholder="最小价格"
          style="width: 150px"
        />
      </a-form-item>
      <a-form-item label="最大价格">
        <a-input-number
          :min="0"
          :precision="2"
          :value="maxPriceDisplayValue"
          placeholder="最大价格（默认无限大）"
          style="width: 150px"
          @blur="handleMaxPriceBlur"
          @change="handleMaxPriceChange"
        />
      </a-form-item>
      <a-form-item>
        <a-button html-type="submit" type="primary">搜索</a-button>
      </a-form-item>
    </a-form>
    <!-- 新增按钮 -->
    <div style="margin: 16px 0">
      <a-button type="primary" @click="showAddModal">新增商品</a-button>
    </div>
    <a-divider />
    <!-- 表格 -->
    <a-table
      :columns="columns"
      :data-source="data"
      :pagination="pagination"
      :scroll="{ x: 1500 }"
      @change="doTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'id'">
          {{ record.id }}
        </template>
        <template v-else-if="column.dataIndex === 'imageUrl'">
          <a-image v-if="record.imageUrl" :preview="true" :src="record.imageUrl" :width="50" />
          <span v-else>无图片</span>
        </template>
        <template v-else-if="column.dataIndex === 'name'">
          <span :title="record.name">
            {{
              record.name && record.name.length > 15
                ? record.name.substring(0, 15) + '...'
                : record.name
            }}
          </span>
        </template>
        <template v-else-if="column.dataIndex === 'title'">
          <span :title="record.title">
            {{
              record.title && record.title.length > 20
                ? record.title.substring(0, 20) + '...'
                : record.title
            }}
          </span>
        </template>
        <template v-else-if="column.dataIndex === 'commoditySpec'">
          <span :title="record.commoditySpec">
            {{
              record.commoditySpec && record.commoditySpec.length > 15
                ? record.commoditySpec.substring(0, 15) + '...'
                : record.commoditySpec
            }}
          </span>
        </template>
        <template v-else-if="column.dataIndex === 'price'">
          ¥{{ record.price?.toFixed(2) }}
        </template>
        <template v-else-if="column.dataIndex === 'sales'">
          {{ record.sales ?? 0 }}
        </template>
        <template v-else-if="column.dataIndex === 'status'">
          <div v-if="record.status === 1">
            <a-tag color="green">上架</a-tag>
          </div>
          <div v-else>
            <a-tag color="red">下架</a-tag>
          </div>
        </template>
        <template v-else-if="column.dataIndex === 'createTime'">
          {{ dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a-button type="link" @click="showDetailModal(record.id)">详情</a-button>
            <a-button type="link" @click="showEditModal(record)">修改</a-button>
            <a-button danger type="link" @click="doDelete(record.id)">删除</a-button>
          </a-space>
        </template>
      </template>
    </a-table>

    <!-- 新增/修改商品弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="modalTitle"
      :width="800"
      @cancel="handleCancel"
      @ok="handleSubmit"
    >
      <a-form :label-col="{ span: 6 }" :model="formState" :wrapper-col="{ span: 18 }">
        <a-form-item :rules="[{ required: true, message: '请输入商品名称' }]" label="商品名称">
          <a-input v-model:value="formState.name" :maxlength="20" placeholder="请输入商品名称" />
        </a-form-item>
        <a-form-item :rules="[{ required: true, message: '请输入商品标题' }]" label="商品标题">
          <a-input v-model:value="formState.title" :maxlength="20" placeholder="请输入商品标题" />
        </a-form-item>
        <a-form-item
          :rules="[{ required: !formState.id, message: '请上传商品图片' }]"
          label="商品图片"
        >
          <div>
            <a-upload
              v-if="!formState.imageUrl"
              :before-upload="handleImageUpload"
              :show-upload-list="false"
              accept="image/*"
            >
              <a-button :loading="imageUploading">
                <UploadOutlined />
                上传图片
              </a-button>
            </a-upload>
            <div v-else style="display: flex; align-items: center; gap: 16px">
              <a-image :preview="true" :src="formState.imageUrl" :width="100" />
              <a-button
                @click="
                  () => {
                    formState.imageUrl = ''
                    formState.imageFile = undefined
                  }
                "
              >
                重新上传
              </a-button>
            </div>
          </div>
        </a-form-item>
        <a-form-item :rules="[{ required: true, message: '请选择商品分类' }]" label="商品分类">
          <a-select v-model:value="formState.categoryId" placeholder="请选择商品分类">
            <a-select-option
              v-for="category in categoryList"
              :key="category.id"
              :value="category.id"
            >
              {{ category.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item :rules="[{ required: true, message: '请输入商品规格' }]" label="商品规格">
          <a-input
            v-model:value="formState.commoditySpec"
            :maxlength="50"
            placeholder="请输入商品规格"
          />
        </a-form-item>
        <a-form-item :rules="[{ required: true, message: '请输入商品价格' }]" label="商品价格">
          <a-input-number
            v-model:value="formState.price"
            :min="0.01"
            :precision="2"
            placeholder="请输入商品价格"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item :rules="[{ required: true, message: '请输入商品库存' }]" label="商品库存">
          <a-input-number
            v-model:value="formState.inventory"
            :min="0"
            placeholder="请输入商品库存"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item v-if="formState.id" label="商品状态">
          <a-select v-model:value="formState.status" placeholder="请选择商品状态">
            <a-select-option :value="1">上架</a-select-option>
            <a-select-option :value="0">下架</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 商品详情弹窗 -->
    <a-modal v-model:open="detailVisible" :footer="null" :width="800" title="商品详情">
      <a-descriptions v-if="detailData" :column="2" bordered>
        <a-descriptions-item label="商品ID">{{ detailData.id }}</a-descriptions-item>
        <a-descriptions-item label="商品名称">{{ detailData.name }}</a-descriptions-item>
        <a-descriptions-item label="商品标题">{{ detailData.title }}</a-descriptions-item>
        <a-descriptions-item label="商品分类">{{ detailData.categoryName }}</a-descriptions-item>
        <a-descriptions-item label="商品规格">{{ detailData.commoditySpec }}</a-descriptions-item>
        <a-descriptions-item label="商品价格"
          >¥{{ detailData.price?.toFixed(2) }}
        </a-descriptions-item>
        <a-descriptions-item label="商品库存">{{ detailData.inventory }}</a-descriptions-item>
        <a-descriptions-item label="商品销量">{{ detailData.sales ?? 0 }}</a-descriptions-item>
        <a-descriptions-item label="商品状态">
          <a-tag v-if="detailData.status === 1" color="green">上架</a-tag>
          <a-tag v-else color="red">下架</a-tag>
        </a-descriptions-item>
        <a-descriptions-item :span="2" label="商品图片">
          <a-image
            v-if="detailData.imageUrl"
            :preview="true"
            :src="detailData.imageUrl"
            :width="200"
          />
          <span v-else>无图片</span>
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">
          {{ dayjs(detailData.createTime).format('YYYY-MM-DD HH:mm:ss') }}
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
import {
  addCommodity,
  deleteCommodityById,
  getById,
  listCommodityByPage,
  updateCommodity,
  updateCommodityImage,
} from '@/api/commodityController'
import { listAll } from '@/api/commodityCategoryController'
import { message, type UploadProps } from 'ant-design-vue'
import { UploadOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'

// 默认最大价格常量
const DEFAULT_MAX_PRICE = 999999999999.99

const columns = [
  {
    title: '商品ID',
    dataIndex: 'id',
    width: 250,
    fixed: 'left',
  },
  {
    title: '商品图片',
    dataIndex: 'imageUrl',
    width: 100,
  },
  {
    title: '商品名称',
    dataIndex: 'name',
    width: 150,
  },
  {
    title: '商品标题',
    dataIndex: 'title',
    width: 200,
  },
  {
    title: '分类名称',
    dataIndex: 'categoryName',
    width: 120,
  },
  {
    title: '商品规格',
    dataIndex: 'commoditySpec',
    width: 150,
  },
  {
    title: '价格',
    dataIndex: 'price',
    width: 100,
  },
  {
    title: '库存',
    dataIndex: 'inventory',
    width: 100,
  },
  {
    title: '销量',
    dataIndex: 'sales',
    width: 100,
  },
  {
    title: '状态',
    dataIndex: 'status',
    width: 100,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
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
const data = ref<API.CommodityInfoVo[]>([])
const total = ref(0)
const categoryList = ref<API.CommodityCategory[]>([])

// 搜索条件
const searchParams = reactive<API.CommodityQueryRequest>({
  pageNum: 1,
  pageSize: 10,
  maxPrice: DEFAULT_MAX_PRICE, // 默认最大价格为无限大
})

// 最大价格显示值：当值为默认值时显示为空，否则显示实际值
const maxPriceDisplayValue = computed(() => {
  if (searchParams.maxPrice === DEFAULT_MAX_PRICE) {
    return undefined // 显示为空，显示占位符
  }
  return searchParams.maxPrice
})

// 弹窗相关
const modalVisible = ref(false)
const detailVisible = ref(false)
const modalTitle = ref('新增商品')
const imageUploading = ref(false)
const detailData = ref<API.CommodityInfoVo | null>(null)

// 表单数据
const formState = reactive<
  Partial<
    API.CommodityUpdateRequest & {
      imageFile?: File
      imageUrl?: string
    }
  >
>({
  id: undefined,
  name: '',
  title: '',
  imageUrl: '',
  categoryId: undefined,
  commoditySpec: '',
  price: undefined,
  inventory: undefined,
  status: 1,
})

// 获取分类列表
const fetchCategoryList = async () => {
  const res = await listAll()
  if (res.data.code === 0 && res.data.data) {
    categoryList.value = res.data.data ?? []
  }
}

// 获取数据
const fetchData = async () => {
  // 确保最大价格有值（如果为空则设置为默认值）
  if (searchParams.maxPrice === undefined || searchParams.maxPrice === null) {
    searchParams.maxPrice = DEFAULT_MAX_PRICE
  }

  // 构建请求参数
  const requestParams: API.CommodityQueryRequest = {
    pageNum: searchParams.pageNum ?? 1,
    pageSize: searchParams.pageSize ?? 10,
  }

  // 添加搜索条件
  if (searchParams.id) requestParams.id = searchParams.id
  if (searchParams.name) requestParams.name = searchParams.name
  if (searchParams.categoryId !== undefined && searchParams.categoryId !== null) {
    requestParams.categoryId = searchParams.categoryId
  }
  if (searchParams.status !== undefined && searchParams.status !== null) {
    requestParams.status = searchParams.status
  }

  // 添加价格区间（maxPrice 总是有值，minPrice 可选）
  if (searchParams.minPrice !== undefined && searchParams.minPrice !== null) {
    requestParams.minPrice = searchParams.minPrice
  }
  // maxPrice 总是有值（默认值或用户输入的值）
  requestParams.maxPrice = searchParams.maxPrice

  const res = await listCommodityByPage(requestParams)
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

// 处理最大价格输入框值变化
const handleMaxPriceChange = (value: number | null) => {
  if (value === null || value === undefined) {
    // 用户清空输入框，恢复为默认值
    searchParams.maxPrice = DEFAULT_MAX_PRICE
  } else {
    // 用户输入了值，使用用户输入的值
    searchParams.maxPrice = value
  }
}

// 处理最大价格输入框失去焦点
const handleMaxPriceBlur = () => {
  // 如果最大价格为空（清空后），恢复为默认值
  if (searchParams.maxPrice === undefined || searchParams.maxPrice === null) {
    searchParams.maxPrice = DEFAULT_MAX_PRICE
  }
}

// 搜索
const doSearch = () => {
  // 确保最大价格有值（如果为空则设置为默认值）
  if (searchParams.maxPrice === undefined || searchParams.maxPrice === null) {
    searchParams.maxPrice = DEFAULT_MAX_PRICE
  }
  // 验证价格区间
  if (
    searchParams.minPrice !== undefined &&
    searchParams.minPrice !== null &&
    searchParams.minPrice > searchParams.maxPrice
  ) {
    message.warning('最小价格不能大于最大价格')
    return
  }
  searchParams.pageNum = 1
  fetchData()
}

// 显示新增弹窗
const showAddModal = () => {
  modalTitle.value = '新增商品'
  Object.assign(formState, {
    id: undefined,
    name: '',
    title: '',
    imageUrl: '',
    categoryId: undefined,
    commoditySpec: '',
    price: undefined,
    inventory: undefined,
    status: 1,
  })
  modalVisible.value = true
}

// 显示修改弹窗
const showEditModal = (record: API.CommodityInfoVo) => {
  modalTitle.value = '修改商品'
  Object.assign(formState, {
    id: record.id,
    name: record.name,
    title: record.title,
    imageUrl: record.imageUrl,
    categoryId: record.categoryId,
    commoditySpec: record.commoditySpec,
    price: record.price,
    inventory: record.inventory,
    status: record.status,
  })
  modalVisible.value = true
}

// 显示详情弹窗
const showDetailModal = async (id: string | undefined) => {
  if (!id) {
    message.warning('商品ID不能为空')
    return
  }
  const res = await getById({ id })
  if (res.data.code === 0 && res.data.data) {
    detailData.value = res.data.data
    detailVisible.value = true
  } else {
    message.error('获取商品详情失败，' + (res.data.message || '未知错误'))
  }
}

// 图片上传（新增/修改表单中）
const handleImageUpload: UploadProps['beforeUpload'] = async (file) => {
  // 无论是新增还是修改，都先保存文件，显示预览，提交时再上传
  formState.imageFile = file
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = () => {
    formState.imageUrl = reader.result as string
  }
  return false
}

// 提交表单
const handleSubmit = async () => {
  if (!formState.name || !formState.title || !formState.categoryId || !formState.commoditySpec) {
    message.warning('请填写完整信息')
    return
  }
  if (!formState.price || formState.price <= 0) {
    message.warning('商品价格必须大于0')
    return
  }
  if (formState.inventory === undefined || formState.inventory < 0) {
    message.warning('商品库存不能为负数')
    return
  }

  try {
    if (formState.id) {
      // 修改商品
      // 如果上传了新图片，先更新图片
      if (formState.imageFile) {
        imageUploading.value = true
        try {
          const formData = new FormData()
          formData.append('image', formState.imageFile)
          const imageRes = await updateCommodityImage(
            { id: formState.id! },
            {},
            {
              data: formData,
              headers: {
                'Content-Type': 'multipart/form-data',
              },
            },
          )
          if (imageRes.data.code === 0 && imageRes.data.data) {
            formState.imageUrl = imageRes.data.data
            message.success('图片上传成功')
          } else {
            message.error(imageRes.data.message ?? '图片上传失败')
            imageUploading.value = false
            return
          }
        } catch (error) {
          message.error('图片上传失败')
          imageUploading.value = false
          return
        } finally {
          imageUploading.value = false
        }
      }

      // 更新商品信息
      const updateData: API.CommodityUpdateRequest = {
        id: formState.id,
        name: formState.name,
        title: formState.title,
        categoryId: formState.categoryId,
        commoditySpec: formState.commoditySpec,
        price: formState.price,
        inventory: formState.inventory,
        status: formState.status,
      }
      const res = await updateCommodity(updateData)
      if (res.data.code === 0) {
        message.success('修改成功')
        modalVisible.value = false
        fetchData()
      } else {
        message.error('修改失败，' + (res.data.message || '未知错误'))
      }
    } else {
      // 新增商品
      if (!formState.imageFile) {
        message.warning('请上传商品图片')
        return
      }
      const formData = new FormData()
      formData.append('name', formState.name!)
      formData.append('title', formState.title!)
      formData.append('image', formState.imageFile)
      formData.append('categoryId', formState.categoryId!.toString())
      formData.append('commoditySpec', formState.commoditySpec!)
      formData.append('price', formState.price!.toString())
      formData.append('inventory', formState.inventory!.toString())

      const res = await addCommodity(
        {
          name: formState.name!,
          title: formState.title!,
          categoryId: formState.categoryId!,
          commoditySpec: formState.commoditySpec!,
          price: formState.price!,
          inventory: formState.inventory!,
        },
        {},
        {
          data: formData,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      )
      if (res.data.code === 0) {
        message.success('新增成功')
        modalVisible.value = false
        fetchData()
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
    title: '',
    imageUrl: '',
    categoryId: undefined,
    commoditySpec: '',
    price: undefined,
    inventory: undefined,
    status: 1,
    imageFile: undefined,
  })
}

// 删除数据
const doDelete = async (id: string | undefined) => {
  if (!id) {
    message.warning('商品ID不能为空')
    return
  }
  const res = await deleteCommodityById({ id })
  if (res.data.code === 0) {
    message.success('删除成功')
    fetchData()
  } else {
    message.error('删除失败，' + (res.data.message || '未知错误'))
  }
}

// 页面加载时请求一次
onMounted(() => {
  fetchCategoryList()
  fetchData()
})
</script>

<style>
#commodityManagePage {
  padding: 24px;
  background: white;
  margin-top: 16px;
}
</style>
