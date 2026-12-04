package com.healthlight.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.healthlight.dto.OrderDTO;
import com.healthlight.entity.Orders;
import java.util.List;
import java.util.Map;

public interface OrdersService extends IService<Orders> {

    /** 创建订单 */
    Orders createOrder(Long userId, OrderDTO dto);

    /** 更新订单状态 */
    Orders updateStatus(Long orderId, String status);

    /** 用户的订单列表 */
    Page<Orders> userOrders(Long userId, int page, int size, String status);

    /** 管理端订单分页 */
    Page<Orders> adminOrders(int page, int size, String status);

    /** 营收趋势 */
    List<Map<String, Object>> revenueTrend();

    /** 健康目标分布 */
    List<Map<String, Object>> dietGoalDistribution();

    /** 状态统计 */
    List<Map<String, Object>> statusCount();

    /** 总览数据 */
    Map<String, Object> dashboardSummary();
}
