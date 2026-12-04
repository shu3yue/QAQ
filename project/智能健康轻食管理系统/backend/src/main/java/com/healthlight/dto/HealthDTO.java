package com.healthlight.dto;

import lombok.Data;
import javax.validation.constraints.NotNull;
import java.math.BigDecimal;

/**
 * 健康数据更新 DTO
 */
@Data
public class HealthDTO {

    private String gender;

    private Integer age;

    @NotNull(message = "身高不能为空")
    private BigDecimal height;

    @NotNull(message = "体重不能为空")
    private BigDecimal weight;

    private BigDecimal targetWeight;

    /** LOW / MODERATE / HIGH */
    private String activityLevel;

    /** LOSE_WEIGHT / KEEP / GAIN_MUSCLE */
    private String dietGoal;
}
