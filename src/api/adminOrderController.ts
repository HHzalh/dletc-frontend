// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 DELETE /admin/order/cancel */
export async function forcedCancel(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.forcedCancelParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseString>('/admin/order/cancel', {
    method: 'DELETE',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 PUT /admin/order/complete/${param0} */
export async function complete(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.completeParams,
  options?: { [key: string]: any },
) {
  const { orderId: param0, ...queryParams } = params
  return request<API.BaseResponseString>(`/admin/order/complete/${param0}`, {
    method: 'PUT',
    params: { ...queryParams },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 PUT /admin/order/delivery/${param0} */
export async function delivery(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.deliveryParams,
  options?: { [key: string]: any },
) {
  const { orderId: param0, ...queryParams } = params
  return request<API.BaseResponseString>(`/admin/order/delivery/${param0}`, {
    method: 'PUT',
    params: { ...queryParams },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /admin/order/historyOrders */
export async function pageAll(body: API.OrderQueryRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponsePageOrder>('/admin/order/historyOrders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
