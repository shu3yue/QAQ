package com.healthlight.controller;

import com.healthlight.common.Result;
import com.healthlight.dto.HealthDTO;
import com.healthlight.entity.UserHealth;
import com.healthlight.service.UserHealthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 健康数据 + 智能推荐
 */
@RestController
@RequestMapping("/health")
public class HealthController {

    @Autowired
    private UserHealthService userHealthService;

    /** 获取当前用户健康档案 */
    @GetMapping("/profile")
    public Result<UserHealth> getProfile(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        UserHealth health = userHealthService.getByUserId(userId);
        return Result.success(health);
    }

    /** 保存/更新健康档案 */
    @PostMapping("/profile")
    public Result<UserHealth> saveProfile(HttpServletRequest request,
                                          @Validated @RequestBody HealthDTO dto) {
        Long userId = (Long) request.getAttribute("userId");
        UserHealth health = userHealthService.saveOrUpdateHealth(userId, dto);
        return Result.success("保存成功", health);
    }

    /** 单独计算 BMI */
    @PostMapping("/bmi")
    public Result<Map<String, Object>> calcBmi(@RequestBody Map<String, BigDecimal> params) {
        BigDecimal height = params.get("height");
        BigDecimal weight = params.get("weight");
        BigDecimal bmi = userHealthService.calculateBmi(height, weight);
        String level = userHealthService.getBmiLevel(bmi);

        Map<String, Object> result = new HashMap<>();
        result.put("bmi", bmi);
        result.put("level", level);
        return Result.success(result);
    }

    /** 智能推荐轻食套餐 */
    @GetMapping("/recommend")
    public Result<List<Map<String, Object>>> recommend(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        List<Map<String, Object>> list = userHealthService.recommendDishes(userId);
        return Result.success(list);
    }
}
