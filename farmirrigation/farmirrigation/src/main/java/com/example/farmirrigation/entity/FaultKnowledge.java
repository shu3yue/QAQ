package com.example.farmirrigation.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("fault_knowledge")
public class FaultKnowledge {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String faultType;
    private String faultSymptom;
    private String faultCause;
    private String repairPlan;
    private String replaceParts;
    private String deviceType;
    private Integer hitCount;
    private LocalDateTime createTime;
    private Integer deleted;
}
