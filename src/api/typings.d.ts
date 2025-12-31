declare namespace API {
  type AddCmmodityCategoryRequest = {
    /** 分类名称 */
    name: string
    /** 父级分类ID 一级分类为0，二级分类为一级分类ID */
    parentId: number
  }

  type addCommodityParams = {
    name: string
    title: string
    categoryId: number
    commoditySpec: string
    price: number
    inventory: number
  }

  type addSingleParams = {
    productId: string
  }

  type BaseResponse = {
    code?: number
    data?: Record<string, any>
    message?: string
  }

  type BaseResponseBoolean = {
    code?: number
    data?: boolean
    message?: string
  }

  type BaseResponseCommodityCategory = {
    code?: number
    data?: CommodityCategory
    message?: string
  }

  type BaseResponseCommodityInfoVo = {
    code?: number
    data?: CommodityInfoVo
    message?: string
  }

  type BaseResponseListCommodityCategory = {
    code?: number
    data?: CommodityCategory[]
    message?: string
  }

  type BaseResponseListShoppingCart = {
    code?: number
    data?: ShoppingCart[]
    message?: string
  }

  type BaseResponseListString = {
    code?: number
    data?: string[]
    message?: string
  }

  type BaseResponseLong = {
    code?: number
    data?: number
    message?: string
  }

  type BaseResponseOrder = {
    code?: number
    data?: Order
    message?: string
  }

  type BaseResponseOrderVo = {
    code?: number
    data?: OrderVo
    message?: string
  }

  type BaseResponsePageCommodityInfoVo = {
    code?: number
    data?: PageCommodityInfoVo
    message?: string
  }

  type BaseResponsePageOrder = {
    code?: number
    data?: PageOrder
    message?: string
  }

  type BaseResponsePageUserVO = {
    code?: number
    data?: PageUserVO
    message?: string
  }

  type BaseResponseString = {
    code?: number
    data?: string
    message?: string
  }

  type BaseResponseUser = {
    code?: number
    data?: User
    message?: string
  }

  type BaseResponseUserVO = {
    code?: number
    data?: UserVO
    message?: string
  }

  type cancelParams = {
    orderId: number
  }

  type CommodityCategory = {
    id?: number
    name?: string
    parentId?: number
    isDeleted?: number
    createTime?: string
    updateTime?: string
  }

  type CommodityCategoryUpdateRequest = {
    /** 分类ID */
    id: number
    /** 分类名称 */
    name?: string
    /** 父级分类ID 一级分类为0，二级分类为一级分类ID */
    parentId?: number
  }

  type CommodityInfoVo = {
    id?: string
    name?: string
    title?: string
    imageUrl?: string
    categoryId?: number
    categoryName?: string
    status?: number
    commoditySpec?: string
    price?: number
    inventory?: number
    sales?: number
    createTime?: string
    updateTime?: string
  }

  type CommodityQueryRequest = {
    pageNum?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    id?: string
    name?: string
    categoryId?: number
    status?: number
    minPrice?: number
    maxPrice?: number
  }

  type CommodityStatusUpdateRequest = {
    /** 商品ID */
    id: string
    /** 商品状态 0：下架，1：上架 */
    status: number
  }

  type CommodityUpdateRequest = {
    /** 商品ID */
    id?: string
    /** 商品名称 */
    name?: string
    /** 商品标题 */
    title?: string
    /** 商品分类ID */
    categoryId?: number
    /** 商品状态 */
    status?: number
    /** 商品规格 */
    commoditySpec?: string
    /** 商品价格 */
    price?: number
    /** 商品库存 */
    inventory?: number
  }

  type completeParams = {
    orderId: number
  }

  type deleteCommodityByIdParams = {
    id: string
  }

  type DeleteRequest = {
    id?: string
  }

  type deleteUsingPOSTParams = {
    id: number
  }

  type deliveryParams = {
    orderId: number
  }

  type detailParams = {
    id: number
  }

  type FindPasswordRequest = {
    phone?: string
    email?: string
  }

  type forcedCancelParams = {
    orderId: number
  }

  type getById1Params = {
    id: number
  }

  type getByIdParams = {
    id: string
  }

  type getUserByIdParams = {
    userId: string
  }

  type listSecondLevelCategoriesParams = {
    parentId: number
  }

  type Order = {
    orderId?: number
    userId?: string
    userName?: string
    address?: string
    payAmount?: number
    orderStatus?: number
    payType?: number
    remark?: string
    payTime?: string
    deliveryTime?: string
    completeTime?: string
    refundTime?: string
    createTime?: string
    updateTime?: string
    orderItems?: OrderItem[]
  }

  type OrderDirectBuyRequest = {
    productId?: string
    quantity?: number
    remark?: string
  }

  type OrderItem = {
    column?: string
    asc?: boolean
  }

  type OrderQueryRequest = {
    pageNum?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    orderId?: number
    userId?: string
    orderStatus?: number
    minPrice?: number
    maxPrice?: number
    beginTime?: string
    endTime?: string
  }

  type OrderSubmitRequest = {
    shoppingCartIds?: number[]
    remark?: string
  }

  type OrderVo = {
    outOfStockIds?: string[]
    orderId?: number
  }

  type PageCommodityInfoVo = {
    records?: CommodityInfoVo[]
    total?: number
    size?: number
    current?: number
    orders?: OrderItem[]
    optimizeCountSql?: PageCommodityInfoVo
    searchCount?: PageCommodityInfoVo
    optimizeJoinOfCountSql?: boolean
    maxLimit?: number
    countId?: string
    pages?: number
  }

  type PageOrder = {
    records?: Order[]
    total?: number
    size?: number
    current?: number
    orders?: OrderItem[]
    optimizeCountSql?: PageOrder
    searchCount?: PageOrder
    optimizeJoinOfCountSql?: boolean
    maxLimit?: number
    countId?: string
    pages?: number
  }

  type PageUserVO = {
    records?: UserVO[]
    total?: number
    size?: number
    current?: number
    orders?: OrderItem[]
    optimizeCountSql?: PageUserVO
    searchCount?: PageUserVO
    optimizeJoinOfCountSql?: boolean
    maxLimit?: number
    countId?: string
    pages?: number
  }

  type paymentParams = {
    orderId: number
    payType: number
  }

  type repetitionParams = {
    orderId: number
  }

  type ResetPasswordRequest = {
    phone?: string
    email?: string
    code?: string
    newPassword?: string
    checkPassword?: string
  }

  type ShoppingCart = {
    id?: number
    userId?: string
    productId?: string
    productName?: string
    image?: string
    price?: number
    quantity?: number
    createTime?: string
    updateTime?: string
  }

  type ShoppingCartDTO = {
    productId?: string
    quantity?: number
  }

  type updateCommodityImageParams = {
    id: string
  }

  type uploadUserAvatarParams = {
    file: string
  }

  type User = {
    userId?: string
    username?: string
    password?: string
    phone?: string
    avatar?: string
    address?: string
    role?: number
    createTime?: string
    updateTime?: string
    isDeleted?: number
  }

  type UserAddRequest = {
    username?: string
    phone?: string
    avatar?: string
    address?: string
    role?: number
  }

  type UserLoginRequest = {
    phone?: string
    password?: string
  }

  type UserQueryRequest = {
    pageNum?: number
    pageSize?: number
    sortField?: string
    sortOrder?: string
    userId?: string
    username?: string
    phone?: string
    role?: number
  }

  type UserRegisterRequest = {
    phone?: string
    password?: string
    checkPassword?: string
  }

  type UserUpdateRequest = {
    userId?: string
    username?: string
    phone?: string
    avatar?: string
    address?: string
    role?: number
  }

  type UserVO = {
    userId?: string
    username?: string
    phone?: string
    avatar?: string
    address?: string
    role?: number
    createTime?: string
    updateTime?: string
  }
}
