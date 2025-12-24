// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 历史订单查询 GET /user/order/historyOrders */
export async function page(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.pageParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponsePageOrder>('/user/order/historyOrders', {
    method: 'GET',
    params: {
      ...params,
      userQueryRequest: undefined,
      ...params['userQueryRequest'],
    },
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

/** 此处后端没有提供注释 POST /user/order/submit */
export async function submit(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.submitParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponseLong>('/user/order/submit', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}
