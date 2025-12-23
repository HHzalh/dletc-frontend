declare namespace API {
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

  type DeleteRequest = {
    id?: string
  }

  type getUserByIdParams = {
    userId: string
  }

  type OrderItem = {
    column?: string
    asc?: boolean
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
