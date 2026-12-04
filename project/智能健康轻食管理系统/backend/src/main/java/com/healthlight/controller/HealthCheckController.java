package com.healthlight.controller;

import com.healthlight.common.Result;
import com.healthlight.entity.Dish;
import com.healthlight.entity.Orders;
import com.healthlight.entity.User;
import com.healthlight.mapper.DishMapper;
import com.healthlight.mapper.OrdersMapper;
import com.healthlight.mapper.UserMapper;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 后端服务中心 / 健康检查 / 状态 API
 * 浏览器直接访问 http://localhost:8086/api/ 会渲染 static/index.html（深色大屏欢迎页）
 * JSON 状态接口: GET /api/status
 */
@RestController
public class HealthCheckController {

    @Resource
    private UserMapper userMapper;
    @Resource
    private DishMapper dishMapper;
    @Resource
    private OrdersMapper ordersMapper;

    /** JSON 健康检查 */
    @GetMapping("/health")
    public Result<Map<String, Object>> health() {
        Map<String, Object> info = new HashMap<>();
        info.put("status", "UP");
        info.put("service", "智能健康轻食管理系统");
        info.put("version", "1.0.0");
        info.put("time", new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date()));
        return Result.success("OK", info);
    }

    /** JSON 统计数据（给前端大屏/欢迎页用） */
    @GetMapping("/status")
    public Result<Map<String, Object>> status() {
        Map<String, Object> info = new HashMap<>();

        // 基础统计
        Long userCount = userMapper.selectCount(null);
        Long dishCount = dishMapper.selectCount(null);
        Long orderCount = ordersMapper.selectCount(null);

        // 今日营收
        List<Orders> all = ordersMapper.selectList(null);
        double todayRevenue = all.stream()
                .filter(o -> o.getPayTime() != null
                        && new SimpleDateFormat("yyyy-MM-dd").format(o.getPayTime())
                                .equals(new SimpleDateFormat("yyyy-MM-dd").format(new Date()))
                        && "PAID".equals(o.getStatus()))
                .mapToDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount().doubleValue() : 0)
                .sum();

        // 订单状态分布
        Map<String, Long> statusDist = new HashMap<>();
        for (Orders o : all) {
            String s = o.getStatus() != null ? o.getStatus() : "UNKNOWN";
            statusDist.merge(s, 1L, Long::sum);
        }

        info.put("userCount", userCount);
        info.put("dishCount", dishCount);
        info.put("orderCount", orderCount);
        info.put("todayRevenue", String.format("%.2f", todayRevenue));
        info.put("orderStatus", statusDist);
        info.put("serverTime", new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date()));

        return Result.success("服务状态正常", info);
    }
}
