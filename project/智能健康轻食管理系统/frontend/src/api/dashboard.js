import request from '../utils/request'

export const dashboardSummary = () => request.get('/admin/dashboard/summary')
export const revenueTrend = () => request.get('/admin/dashboard/revenue-trend')
export const goalDistribution = () => request.get('/admin/dashboard/goal-distribution')
export const statusCount = () => request.get('/admin/dashboard/status-count')
