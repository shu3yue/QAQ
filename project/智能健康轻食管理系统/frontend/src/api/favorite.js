import request from '../utils/request'

// 添加收藏
export const addFavorite = (dishId) => request.post('/favorite/add', { dishId })

// 取消收藏
export const removeFavorite = (dishId) => request.post('/favorite/remove', { dishId })

// 收藏列表
export const listFavorites = () => request.get('/favorite/list')

// 检查是否已收藏
export const checkFavorite = (dishId) => request.get('/favorite/check', { params: { dishId } })

// 收藏数量
export const countFavorites = () => request.get('/favorite/count')
