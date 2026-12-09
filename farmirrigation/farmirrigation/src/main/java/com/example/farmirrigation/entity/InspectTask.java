package com.example.farmirrigation.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("inspect_task")
public class InspectTask {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String taskName;
    private Long deviceId;
    private Long inspectorId;
    private LocalDate planDate;
    private String status;
    private String remark;
    private LocalDateTime createTime;
    private Integer deleted;
}
