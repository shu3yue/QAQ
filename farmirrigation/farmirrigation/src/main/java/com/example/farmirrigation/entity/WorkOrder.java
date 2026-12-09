package com.example.farmirrigation.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("work_order")
public class WorkOrder {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String orderCode;
    private Long deviceId;
    private String deviceNameText;
    private Long reporterId;
    private String faultDesc;
    private String status;
    private Long repairmanId;
    private String auditRemark;
    private String assignRemark;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private Integer deleted;
}
