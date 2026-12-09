package com.example.farmirrigation.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("farming_calendar")
public class FarmingCalendar {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String cropName;
    private String area;
    private String irrigationCycle;
    private LocalDate busyStart;
    private LocalDate busyEnd;
    private LocalDateTime createTime;
    private Integer deleted;
}
