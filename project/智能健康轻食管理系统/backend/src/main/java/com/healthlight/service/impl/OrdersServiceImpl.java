package com.healthlight.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.healthlight.dto.OrderDTO;
import com.healthlight.entity.Dish;
import com.healthlight.entity.OrderItem;
import com.healthlight.entity.Orders;
import com.healthlight.entity.User;
import com.healthlight.mapper.DishMapper;
import com.healthlight.mapper.OrderItemMapper;
import com.healthlight.mapper.OrdersMapper;
import com.healthlight.mapper.UserMapper;
import com.healthlight.service.OrdersService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class OrdersServiceImpl extends ServiceImpl<OrdersMapper, Orders> implements OrdersService {

    @Autowired
    private OrderItemMapper orderItemMapper;

    @Autowired
    private DishMapper dishMapper;

    @Autowired
    private UserMapper userMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Orders createOrder(Long userId, OrderDTO dto) {
        // 先创建并保存订单（获取 orderId）
        Orders order = new Orders();
        order.setOrderNo(generateOrderNo());
        order.setUserId(userId);
        order.setStatus("PENDING");
        order.setAddress(dto.getAddress());
        order.setRemark(dto.getRemark());
        order.setTotalAmount(BigDecimal.ZERO); // 先占位
        this.save(order);

        BigDecimal total = BigDecimal.ZERO;

        // 处理订单项（此时 order.getId() 已有值）
        for (OrderDTO.OrderItemDTO itemDTO : dto.getItems()) {
            Dish dish = dishMapper.selectById(itemDTO.getDishId());
            if (dish == null) {
                throw new RuntimeException("菜品不存在: " + itemDTO.getDishId());
            }
            // 累加金额
            BigDecimal itemTotal = dish.getPrice().multiply(new BigDecimal(itemDTO.getQuantity()));
            total = total.add(itemTotal);

            // 插入明细（带 orderId）
            OrderItem item = new OrderItem();
            item.setOrderId(order.getId());
            item.setDishId(dish.getId());
            item.setDishName(dish.getName());
            item.setPrice(dish.getPrice());
            item.setQuantity(itemDTO.getQuantity());
            orderItemMapper.insert(item);

            // 更新菜品销量
            dish.setSaleCount(dish.getSaleCount() + itemDTO.getQuantity());
            dishMapper.updateById(dish);
        }

        // 更新订单总金额
        order.setTotalAmount(total);
        this.updateById(order);

        return order;
    }

    @Override
    public Orders updateStatus(Long orderId, String status) {
        Orders order = this.getById(orderId);
        if (order == null) {
            throw new RuntimeException("订单不存在");
        }
        order.setStatus(status);

        if ("PAID".equals(status)) {
            order.setPayTime(LocalDateTime.now());
        }
        if ("COMPLETED".equals(status)) {
            order.setCompleteTime(LocalDateTime.now());
        }

        this.updateById(order);
        return order;
    }

    @Override
    public Page<Orders> userOrders(Long userId, int page, int size, String status) {
        Page<Orders> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Orders> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Orders::getUserId, userId);
        if (StringUtils.hasText(status)) {
            wrapper.eq(Orders::getStatus, status);
        }
        wrapper.orderByDesc(Orders::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public Page<Orders> adminOrders(int page, int size, String status) {
        Page<Orders> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<Orders> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(status)) {
            wrapper.eq(Orders::getStatus, status);
        }
        wrapper.orderByDesc(Orders::getCreateTime);
        return this.page(pageParam, wrapper);
    }

    @Override
    public List<Map<String, Object>> revenueTrend() {
        return baseMapper.selectRevenueTrend();
    }

    @Override
    public List<Map<String, Object>> dietGoalDistribution() {
        return baseMapper.selectDietGoalDistribution();
    }

    @Override
    public List<Map<String, Object>> statusCount() {
        return baseMapper.selectStatusCount();
    }

    @Override
    public Map<String, Object> dashboardSummary() {
        Map<String, Object> summary = new LinkedHashMap<>();

        // 总用户数
        Long userCount = userMapper.selectCount(new LambdaQueryWrapper<User>());
        summary.put("userCount", userCount);

        // 总订单数
        Long orderCount = this.count();
        summary.put("orderCount", orderCount);

        // 今日订单
        LambdaQueryWrapper<Orders> todayWrapper = new LambdaQueryWrapper<>();
        todayWrapper.apply("CAST(create_time AS DATE) = CURRENT_DATE");
        Long todayOrderCount = this.count(todayWrapper);
        summary.put("todayOrderCount", todayOrderCount);

        // 今日营收
        BigDecimal todayRevenue = this.list(todayWrapper).stream()
                .map(Orders::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        summary.put("todayRevenue", todayRevenue);

        // 总营收
        BigDecimal totalRevenue = this.list().stream()
                .filter(o -> !"CANCELLED".equals(o.getStatus()))
                .map(Orders::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        summary.put("totalRevenue", totalRevenue);

        return summary;
    }

    private String generateOrderNo() {
        return "OL" + System.currentTimeMillis() + (int) (Math.random() * 1000);
    }
}
