package com.example.farmirrigation.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.farmirrigation.entity.FarmingCalendar;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface FarmingCalendarService extends IService<FarmingCalendar> {
    /** 获取所有农时记录 */
    List<FarmingCalendar> listAll();
    /** 计算指定片区当前是否处于农忙窗口期（需避开维保） */
    Map<String, Object> checkBusyPeriod(String area, LocalDate date);
    /** 获取建议维保日期（避开农忙） */
    LocalDate suggestMaintenanceDate(String area, LocalDate preferredDate);
}
