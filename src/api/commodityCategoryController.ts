// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /commodity/category/add */
export async function add(body: API.AddCmmodityCategoryRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/commodity/category/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /commodity/category/delete */
export async function deleteUsingPost(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.deleteUsingPOSTParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean>('/commodity/category/delete', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /commodity/category/get */
export async function getById1(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getById1Params,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseCommodityCategory>('/commodity/category/get', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /commodity/category/list */
export async function listAll(options?: { [key: string]: any }) {
  return request<API.BaseResponseListCommodityCategory>('/commodity/category/list', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /commodity/category/list/first-level */
export async function listFirstLevelCategories(options?: { [key: string]: any }) {
  return request<API.BaseResponseListCommodityCategory>('/commodity/category/list/first-level', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /commodity/category/list/second-level */
export async function listSecondLevelCategories(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.listSecondLevelCategoriesParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseListCommodityCategory>('/commodity/category/list/second-level', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /commodity/category/update */
export async function update1(
  body: API.CommodityCategoryUpdateRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean>('/commodity/category/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
