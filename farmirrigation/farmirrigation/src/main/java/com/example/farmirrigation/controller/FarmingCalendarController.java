package com.example.farmirrigation.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.common.UserContext;
import com.example.farmirrigation.entity.Device;
import com.example.farmirrigation.entity.FarmingCalendar;
import com.example.farmirrigation.service.DeviceService;
import com.example.farmirrigation.service.FarmingCalendarService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * 农时联动维保提醒
 */
@RestController
@RequestMapping("/api/farming")
@RequiredArgsConstructor
public class FarmingCalendarController {

    private final FarmingCalendarService service;
    private final DeviceService deviceService;

    /** 动态拉取所有片区（设备表 + 农时表 去重合并） */
    @GetMapping("/areas")
    public Result<List<String>> areas() {
        Set<String> set = new LinkedHashSet<>();
        deviceService.list(new LambdaQueryWrapper<Device>().select(Device::getArea).isNotNull(Device::getArea))
                .forEach(d -> { if (d.getArea() != null && !d.getArea().isBlank()) set.add(d.getArea().trim()); });
        service.list(new LambdaQueryWrapper<FarmingCalendar>().select(FarmingCalendar::getArea).isNotNull(FarmingCalendar::getArea))
                .forEach(f -> { if (f.getArea() != null && !f.getArea().isBlank()) set.add(f.getArea().trim()); });
        List<String> list = new ArrayList<>(set);
        return Result.ok(list, "查询成功");
    }

    @GetMapping("/list")
    public Result<List<FarmingCalendar>> list() {
        return Result.ok(service.listAll(), "查询成功");
    }

    /** 检查指定片区某日是否农忙（需避开维保） */
    @GetMapping("/check")
    public Result<Map<String, Object>> check(
            @RequestParam(required = false) String area,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        if (date == null) date = LocalDate.now();
        return Result.ok(service.checkBusyPeriod(area, date), "检查完成");
    }

    /** 获取建议维保日期（自动避开农忙） */
    @GetMapping("/suggest")
    public Result<Map<String, Object>> suggest(
            @RequestParam(required = false) String area,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate preferred) {
        LocalDate d = service.suggestMaintenanceDate(area, preferred);
        Map<String, Object> res = Map.of("suggestedDate", d, "area", area == null ? "全镇" : area);
        return Result.ok(res, "建议维保日期：" + d);
    }

    @PostMapping
    public Result<FarmingCalendar> save(@RequestBody FarmingCalendar entity) {
        UserContext.requireRole("ADMIN");
        if (entity.getCreateTime() == null) entity.setCreateTime(java.time.LocalDateTime.now());
        if (entity.getDeleted() == null) entity.setDeleted(0);
        service.save(entity);
        return Result.ok(entity, "保存成功");
    }

    @PutMapping
    public Result<FarmingCalendar> update(@RequestBody FarmingCalendar entity) {
        UserContext.requireRole("ADMIN");
        service.updateById(entity);
        return Result.ok(entity, "更新成功");
    }

    @DeleteMapping("/{id}")
    public Result<Void> del(@PathVariable Long id) {
        UserContext.requireRole("ADMIN");
        service.removeById(id);
        return Result.ok(null, "删除成功");
    }
}
