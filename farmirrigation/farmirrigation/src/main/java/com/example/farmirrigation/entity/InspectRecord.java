package com.example.farmirrigation.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("inspect_record")
public class InspectRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long taskId;
    private Long deviceId;
    // 自由输入时存文字
    private String taskNameText;
    private String deviceNameText;
    private Long inspectorId;
    private LocalDateTime checkTime;
    private Integer isNormal;
    private String photoPath;
    private String remark;
    private LocalDateTime createTime;
    private Integer deleted;
}
