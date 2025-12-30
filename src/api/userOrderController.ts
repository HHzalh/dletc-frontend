// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 DELETE /user/order/cancel */
export async function cancel(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.cancelParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseString>('/user/order/cancel', {
    method: 'DELETE',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /user/order/directBuy */
export async function directBuy(body: API.OrderDirectBuyRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseOrderVo>('/user/order/directBuy', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /user/order/historyOrders */
export async function page(body: API.OrderQueryRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponsePageOrder>('/user/order/historyOrders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /user/order/orderDetail/${param0} */
export async function detail(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.detailParams,
  options?: { [key: string]: any },
) {
  const { id: param0, ...queryParams } = params
  return request<API.BaseResponseOrder>(`/user/order/orderDetail/${param0}`, {
    method: 'GET',
    params: { ...queryParams },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /user/order/payment */
export async function payment(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.paymentParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseString>('/user/order/payment', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /user/order/repetition */
export async function repetition(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.repetitionParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseListString>('/user/order/repetition', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /user/order/submit */
export async function submit(body: API.OrderSubmitRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseOrderVo>('/user/order/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
