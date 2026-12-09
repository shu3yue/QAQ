package com.example.farmirrigation.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.farmirrigation.entity.FarmingCalendar;
import com.example.farmirrigation.mapper.FarmingCalendarMapper;
import com.example.farmirrigation.service.FarmingCalendarService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 农时联动维保提醒服务
 * 根据片区农忙窗口期计算建议维保时间，避开集中灌溉时段。
 */
@Service
public class FarmingCalendarServiceImpl
        extends ServiceImpl<FarmingCalendarMapper, FarmingCalendar>
        implements FarmingCalendarService {

    @Override
    public List<FarmingCalendar> listAll() {
        return this.list(new LambdaQueryWrapper<FarmingCalendar>().eq(FarmingCalendar::getDeleted, 0));
    }

    @Override
    public Map<String, Object> checkBusyPeriod(String area, LocalDate date) {
        Map<String, Object> result = new HashMap<>();
        result.put("area", area);
        result.put("checkDate", date);
        result.put("isBusy", false);
        result.put("busyInfo", "");
        // 匹配片区农忙记录（含"全镇"通配）
        List<FarmingCalendar> records = this.listAll().stream()
                .filter(r -> area == null || area.equals(r.getArea()) || "全镇".equals(r.getArea()) || r.getArea() == null)
                .toList();
        for (FarmingCalendar r : records) {
            if (r.getBusyStart() != null && r.getBusyEnd() != null
                    && !date.isBefore(r.getBusyStart()) && !date.isAfter(r.getBusyEnd())) {
                result.put("isBusy", true);
                result.put("busyInfo", r.getCropName() + "（" + r.getBusyStart() + "~" + r.getBusyEnd() + "）农忙期");
                result.put("suggestDate", suggestMaintenanceDate(area, date));
                break;
            }
        }
        return result;
    }

    @Override
    public LocalDate suggestMaintenanceDate(String area, LocalDate preferredDate) {
        if (preferredDate == null) preferredDate = LocalDate.now();
        // 从 prefferedDate 往后找 30 天内第一个非农忙日
        List<FarmingCalendar> all = this.listAll();
        LocalDate d = preferredDate;
        for (int i = 0; i < 30; i++) {
            LocalDate candidate = d.plusDays(i);
            boolean busy = false;
            for (FarmingCalendar r : all) {
                boolean areaMatch = area == null || area.equals(r.getArea()) || "全镇".equals(r.getArea()) || r.getArea() == null;
                if (areaMatch && r.getBusyStart() != null && r.getBusyEnd() != null
                        && !candidate.isBefore(r.getBusyStart()) && !candidate.isAfter(r.getBusyEnd())) {
                    busy = true; break;
                }
            }
            if (!busy) return candidate;
        }
        return preferredDate.plusDays(30);
    }
}
