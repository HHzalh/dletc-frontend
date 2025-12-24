// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /commodity/add */
export async function addCommodity(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.addCommodityParams,
  body: {},
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseString>('/commodity/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    params: {
      ...params,
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /commodity/delete */
export async function deleteCommodityById(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.deleteCommodityByIdParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean>('/commodity/delete', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /commodity/get */
export async function getById(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getByIdParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseCommodityInfoVo>('/commodity/get', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /commodity/list/page */
export async function listCommodityByPage(
  body: API.CommodityQueryRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponsePageCommodityInfoVo>('/commodity/list/page', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /commodity/update */
export async function updateCommodity(
  body: API.CommodityUpdateRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean>('/commodity/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /commodity/update/image */
export async function updateCommodityImage(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.updateCommodityImageParams,
  body: {},
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseString>('/commodity/update/image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    params: {
      ...params,
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /commodity/update/status */
export async function updateCommodityStatus(
  body: API.CommodityStatusUpdateRequest,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseBoolean>('/commodity/update/status', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
