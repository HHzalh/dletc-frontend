// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 DELETE /user/shoppingCart/clean */
export async function clean(options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/user/shoppingCart/clean', {
    method: 'DELETE',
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
export async function update(body: API.ShoppingCartDTO, options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/user/shoppingCart/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
