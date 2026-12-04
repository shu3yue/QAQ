import request from '../utils/request'

// 添加饮食记录
export const addRecord = (data) => request.post('/record/add', data)

// 按日期查询记录
export const listRecords = (date) => request.get('/record/list', { params: { date } })

// 删除记录
export const deleteRecord = (id) => request.post('/record/delete', { id })

// 近 N 天热量趋势
export const getTrend = (days = 7) => request.get('/record/trend', { params: { days } })
