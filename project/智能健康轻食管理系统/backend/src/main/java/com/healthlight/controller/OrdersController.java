package com.healthlight.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.healthlight.common.Result;
import com.healthlight.dto.OrderDTO;
import com.healthlight.entity.OrderItem;
import com.healthlight.entity.Orders;
import com.healthlight.mapper.OrderItemMapper;
import com.healthlight.service.OrdersService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 订单管理
 */
@RestController
@RequestMapping("/order")
public class OrdersController {

    @Autowired
    private OrdersService ordersService;

    @Autowired
    private OrderItemMapper orderItemMapper;

    /** 用户下单 */
    @PostMapping("/create")
    public Result<Orders> create(HttpServletRequest request, @RequestBody OrderDTO dto) {
        Long userId = (Long) request.getAttribute("userId");
        try {
            Orders order = ordersService.createOrder(userId, dto);
            return Result.success("下单成功", order);
        } catch (Exception e) {
            return Result.error(400, e.getMessage());
        }
    }

    /** 用户 - 我的订单 */
    @GetMapping("/my")
    public Result<Page<Orders>> myOrders(HttpServletRequest request,
                                          @RequestParam(defaultValue = "1") int page,
                                          @RequestParam(defaultValue = "10") int size,
                                          @RequestParam(required = false) String status) {
        Long userId = (Long) request.getAttribute("userId");
        return Result.success(ordersService.userOrders(userId, page, size, status));
    }

    /** 订单详情（含明细） */
    @GetMapping("/detail/{id}")
    public Result<Map<String, Object>> detail(@PathVariable Long id) {
        Orders order = ordersService.getById(id);
        if (order == null) return Result.error("订单不存在");

        List<OrderItem> items = orderItemMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<OrderItem>()
                        .eq(OrderItem::getOrderId, id));

        Map<String, Object> result = new HashMap<>();
        result.put("order", order);
        result.put("items", items);
        return Result.success(result);
    }

    /** 更新订单状态 */
    @PutMapping("/status/{id}")
    public Result<Orders> updateStatus(@PathVariable Long id,
                                        @RequestBody Map<String, String> params) {
        String status = params.get("status");
        Orders order = ordersService.updateStatus(id, status);
        return Result.success("状态更新成功", order);
    }

    /** 管理端 - 订单分页 */
    @GetMapping("/admin/page")
    public Result<Page<Orders>> adminPage(@RequestParam(defaultValue = "1") int page,
                                           @RequestParam(defaultValue = "10") int size,
                                           @RequestParam(required = false) String status) {
        return Result.success(ordersService.adminOrders(page, size, status));
    }
}
