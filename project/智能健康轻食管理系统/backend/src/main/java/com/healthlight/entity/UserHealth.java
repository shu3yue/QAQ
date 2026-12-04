package com.healthlight.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 用户健康档案
 */
@Data
@TableName("user_health")
public class UserHealth {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private String gender;

    private Integer age;

    /** 身高 cm */
    private BigDecimal height;

    /** 体重 kg */
    private BigDecimal weight;

    /** 目标体重 kg */
    private BigDecimal targetWeight;

    /** 活动量: LOW / MODERATE / HIGH */
    private String activityLevel;

    /** 饮食目标: LOSE_WEIGHT / KEEP / GAIN_MUSCLE */
    private String dietGoal;

    /** BMI */
    private BigDecimal bmi;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
