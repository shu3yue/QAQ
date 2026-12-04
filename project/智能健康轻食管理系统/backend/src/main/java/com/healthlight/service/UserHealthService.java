package com.healthlight.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.healthlight.dto.HealthDTO;
import com.healthlight.entity.UserHealth;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface UserHealthService extends IService<UserHealth> {

    /** 获取当前用户健康档案 */
    UserHealth getByUserId(Long userId);

    /** 更新或创建健康档案 */
    UserHealth saveOrUpdateHealth(Long userId, HealthDTO dto);

    /** 计算 BMI */
    BigDecimal calculateBmi(BigDecimal height, BigDecimal weight);

    /** 获取 BMI 等级描述 */
    String getBmiLevel(BigDecimal bmi);

    /** 智能推荐套餐（根据健康数据匹配菜品） */
    List<Map<String, Object>> recommendDishes(Long userId);
}
