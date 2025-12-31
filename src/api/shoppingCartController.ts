// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /user/shoppingCart/add */
export async function addSingle(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.addSingleParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseString>('/user/shoppingCart/add', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 DELETE /user/shoppingCart/clean */
export async function clean(options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/user/shoppingCart/clean', {
    method: 'DELETE',
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 DELETE /user/shoppingCart/delete */
export async function deleteByIds(body: string[], options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/user/shoppingCart/delete', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /user/shoppingCart/list */
export async function list(options?: { [key: string]: any }) {
  return request<API.BaseResponseListShoppingCart>('/user/shoppingCart/list', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /user/shoppingCart/update */
export async function addOrUpdate(body: API.ShoppingCartDTO, options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/user/shoppingCart/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
