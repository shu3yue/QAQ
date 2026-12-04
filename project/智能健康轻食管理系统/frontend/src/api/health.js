import request from '../utils/request'

export const getHealthProfile = () => request.get('/health/profile')
export const saveHealthProfile = (data) => request.post('/health/profile', data)
export const calcBmi = (data) => request.post('/health/bmi', data)
export const recommendDishes = () => request.get('/health/recommend')
