package com.example.farmirrigation.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.common.UserContext;
import com.example.farmirrigation.entity.Device;
import com.example.farmirrigation.service.DeviceService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/device")
@RequiredArgsConstructor
public class DeviceController {

    private final DeviceService deviceService;

    @GetMapping("/page")
    public Result<?> page(@RequestParam(defaultValue = "1") long current,
                          @RequestParam(defaultValue = "10") long size,
                          @RequestParam(required = false) String deviceCode,
                          @RequestParam(required = false) String deviceName,
                          @RequestParam(required = false) String deviceType) {
        LambdaQueryWrapper<Device> qw = new LambdaQueryWrapper<>();
        if (deviceCode != null && !deviceCode.isBlank()) qw.like(Device::getDeviceCode, deviceCode);
        if (deviceName != null && !deviceName.isBlank()) qw.like(Device::getDeviceName, deviceName);
        if (deviceType != null && !deviceType.isBlank()) qw.eq(Device::getDeviceType, deviceType);
        qw.orderByDesc(Device::getId);
        return Result.ok(deviceService.page(new Page<>(current, size), qw));
    }

    @GetMapping("/list")
    public Result<?> list() {
        return Result.ok(deviceService.list(new LambdaQueryWrapper<Device>()
                .eq(Device::getDeleted, 0)
                .orderByDesc(Device::getId)));
    }

    @PostMapping
    public Result<?> save(@RequestBody Device device) {
        UserContext.requireRole("ADMIN", "OPS");
        device.setCreateTime(LocalDateTime.now());
        if (device.getStatus() == null) device.setStatus("NORMAL");
        deviceService.save(device);
        return Result.ok("新增成功");
    }

    @PutMapping
    public Result<?> update(@RequestBody Device device) {
        UserContext.requireRole("ADMIN", "OPS");
        deviceService.updateById(device);
        return Result.ok("修改成功");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        UserContext.requireRole("ADMIN");
        deviceService.removeById(id);
        return Result.ok("删除成功");
    }
}
