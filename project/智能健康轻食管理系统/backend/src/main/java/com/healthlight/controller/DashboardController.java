package com.healthlight.controller;

import com.healthlight.common.Result;
import com.healthlight.service.OrdersService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 管理员大屏数据接口
 */
@RestController
@RequestMapping("/admin/dashboard")
public class DashboardController {

    @Autowired
    private OrdersService ordersService;

    /** 总览数据（用户数、订单数、今日营收等） */
    @GetMapping("/summary")
    public Result<Map<String, Object>> summary() {
        return Result.success(ordersService.dashboardSummary());
    }

    /** 营收趋势（近7天） */
    @GetMapping("/revenue-trend")
    public Result<List<Map<String, Object>>> revenueTrend() {
        return Result.success(ordersService.revenueTrend());
    }

    /** 用户健康目标分布 */
    @GetMapping("/goal-distribution")
    public Result<List<Map<String, Object>>> goalDistribution() {
        return Result.success(ordersService.dietGoalDistribution());
    }

    /** 订单状态统计 */
    @GetMapping("/status-count")
    public Result<List<Map<String, Object>>> statusCount() {
        return Result.success(ordersService.statusCount());
    }
}
