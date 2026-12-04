import request from '../utils/request'

export const createOrder = (data) => request.post('/order/create', data)
export const myOrders = (params) => request.get('/order/my', { params })
export const orderDetail = (id) => request.get(`/order/detail/${id}`)
export const updateOrderStatus = (id, status) => request.put(`/order/status/${id}`, { status })
export const adminOrders = (params) => request.get('/order/admin/page', { params })
