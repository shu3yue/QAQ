package com.example.farmirrigation.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("ai_recognize_record")
public class AiRecognizeRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long inspectRecordId;
    private String photoPath;
    private String faultType;
    private String faultDesc;
    private BigDecimal confidence;
    private LocalDateTime recognizeTime;
    private LocalDateTime createTime;
    private Integer deleted;
}
