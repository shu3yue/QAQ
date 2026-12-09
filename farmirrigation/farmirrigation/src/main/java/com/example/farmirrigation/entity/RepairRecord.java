package com.example.farmirrigation.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("repair_record")
public class RepairRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long orderId;
    private Long repairmanId;
    private String material;
    private BigDecimal workHours;
    private String repairDesc;
    private LocalDateTime finishTime;
    private LocalDateTime createTime;
    private Integer deleted;
}
