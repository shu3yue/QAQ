package com.healthlight.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.healthlight.dto.HealthDTO;
import com.healthlight.entity.Dish;
import com.healthlight.entity.UserHealth;
import com.healthlight.mapper.DishMapper;
import com.healthlight.mapper.UserHealthMapper;
import com.healthlight.service.UserHealthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class UserHealthServiceImpl extends ServiceImpl<UserHealthMapper, UserHealth> implements UserHealthService {

    @Autowired
    private DishMapper dishMapper;

    @Override
    public UserHealth getByUserId(Long userId) {
        LambdaQueryWrapper<UserHealth> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(UserHealth::getUserId, userId);
        return this.getOne(wrapper);
    }

    @Override
    public UserHealth saveOrUpdateHealth(Long userId, HealthDTO dto) {
        UserHealth health = getByUserId(userId);
        if (health == null) {
            health = new UserHealth();
            health.setUserId(userId);
        }
        health.setGender(dto.getGender());
        health.setAge(dto.getAge());
        health.setHeight(dto.getHeight());
        health.setWeight(dto.getWeight());
        health.setTargetWeight(dto.getTargetWeight());
        health.setActivityLevel(dto.getActivityLevel() != null ? dto.getActivityLevel() : "MODERATE");
        health.setDietGoal(dto.getDietGoal() != null ? dto.getDietGoal() : "KEEP");

        // 自动计算 BMI
        BigDecimal bmi = calculateBmi(dto.getHeight(), dto.getWeight());
        health.setBmi(bmi);

        this.saveOrUpdate(health);
        return health;
    }

    @Override
    public BigDecimal calculateBmi(BigDecimal height, BigDecimal weight) {
        if (height == null || weight == null || height.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }
        // BMI = 体重(kg) / 身高(m)^2
        BigDecimal heightMeter = height.divide(new BigDecimal("100"), 4, RoundingMode.HALF_UP);
        BigDecimal bmi = weight.divide(heightMeter.multiply(heightMeter), 2, RoundingMode.HALF_UP);
        return bmi;
    }

    @Override
    public String getBmiLevel(BigDecimal bmi) {
        if (bmi == null) return "未知";
        if (bmi.compareTo(new BigDecimal("18.5")) < 0) return "偏瘦";
        if (bmi.compareTo(new BigDecimal("24")) < 0) return "正常";
        if (bmi.compareTo(new BigDecimal("28")) < 0) return "偏胖";
        return "肥胖";
    }

    @Override
    public List<Map<String, Object>> recommendDishes(Long userId) {
        UserHealth health = getByUserId(userId);

        // 查询所有上架菜品
        LambdaQueryWrapper<Dish> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Dish::getStatus, 1);
        List<Dish> allDishes = dishMapper.selectList(wrapper);

        if (allDishes.isEmpty()) return Collections.emptyList();

        // 无健康档案时，返回综合推荐
        if (health == null) {
            return allDishes.stream().limit(6).map(this::dishToMap).collect(Collectors.toList());
        }

        String goal = health.getDietGoal(); // LOSE_WEIGHT / KEEP / GAIN_MUSCLE
        BigDecimal bmi = health.getBmi();
        String activity = health.getActivityLevel();

        // 根据目标筛选
        List<Dish> filtered = allDishes.stream().filter(dish -> {
            // 减重目标：低热量、低脂肪、高蛋白
            if ("LOSE_WEIGHT".equals(goal)) {
                return dish.getCalories() <= 450
                        && dish.getFat().compareTo(new BigDecimal("15")) <= 0
                        && dish.getProtein().compareTo(new BigDecimal("15")) >= 0;
            }
            // 增肌目标：高蛋白、适量热量
            if ("GAIN_MUSCLE".equals(goal)) {
                return dish.getProtein().compareTo(new BigDecimal("25")) >= 0
                        && dish.getCalories() >= 300;
            }
            // 维持目标：均衡营养
            return dish.getCalories() >= 200 && dish.getCalories() <= 500;
        }).collect(Collectors.toList());

        // 如果筛选后太少，补充热门菜品
        if (filtered.size() < 3) {
            Set<Long> existIds = filtered.stream().map(Dish::getId).collect(Collectors.toSet());
            allDishes.stream()
                    .filter(d -> !existIds.contains(d.getId()))
                    .sorted(Comparator.comparing(Dish::getSaleCount).reversed())
                    .limit(3 - filtered.size())
                    .forEach(filtered::add);
        }

        // 按"适合度"排序（结合BMI差异和活动量）
        filtered.sort((a, b) -> {
            int scoreA = calcScore(a, health);
            int scoreB = calcScore(b, health);
            return scoreB - scoreA;
        });

        return filtered.stream().limit(6).map(this::dishToMap).collect(Collectors.toList());
    }

    private int calcScore(Dish dish, UserHealth health) {
        int score = 0;
        String goal = health.getDietGoal();

        // 蛋白质加分
        score += dish.getProtein().intValue() * 2;
        // 低脂肪加分（减重时）
        if ("LOSE_WEIGHT".equals(goal)) {
            score += (20 - dish.getFat().intValue()) * 3;
        }
        // 膳食纤维加分
        score += dish.getFiber().intValue() * 2;
        // 销量加权
        score += Math.min(dish.getSaleCount() / 10, 10);

        return score;
    }

    private Map<String, Object> dishToMap(Dish dish) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", dish.getId());
        map.put("name", dish.getName());
        map.put("category", dish.getCategory());
        map.put("price", dish.getPrice());
        map.put("calories", dish.getCalories());
        map.put("protein", dish.getProtein());
        map.put("fat", dish.getFat());
        map.put("carbohydrate", dish.getCarbohydrate());
        map.put("fiber", dish.getFiber());
        map.put("description", dish.getDescription());
        map.put("saleCount", dish.getSaleCount());
        return map;
    }
}
