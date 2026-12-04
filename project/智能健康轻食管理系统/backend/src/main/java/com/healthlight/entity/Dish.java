package com.healthlight.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 菜品/轻食商品
 */
@Data
@TableName("dish")
public class Dish {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String name;

    /** 分类 */
    private String category;

    private String description;

    private String image;

    private BigDecimal price;

    /** 热量 kcal */
    private Integer calories;

    /** 蛋白质 g */
    private BigDecimal protein;

    /** 脂肪 g */
    private BigDecimal fat;

    /** 碳水化合物 g */
    private BigDecimal carbohydrate;

    /** 膳食纤维 g */
    private BigDecimal fiber;

    /** 销量 */
    private Integer saleCount;

    /** 1上架 0下架 */
    private Integer status;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
