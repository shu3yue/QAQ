import request from '../utils/request'

// 用户端
export const listDishes = () => request.get('/dish/list')
export const getDishDetail = (id) => request.get(`/dish/detail/${id}`)

// 管理端
export const pageDishes = (params) => request.get('/dish/admin/page', { params })
export const addDish = (data) => request.post('/dish/admin', data)
export const updateDish = (data) => request.put('/dish/admin', data)
export const deleteDish = (id) => request.delete(`/dish/admin/${id}`)
export const topSaleDishes = (limit = 10) => request.get('/dish/admin/top-sale', { params: { limit } })
