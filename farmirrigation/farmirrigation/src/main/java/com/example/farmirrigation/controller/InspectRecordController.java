package com.example.farmirrigation.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.farmirrigation.common.BizException;
import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.common.UserContext;
import com.example.farmirrigation.entity.InspectRecord;
import com.example.farmirrigation.entity.InspectTask;
import com.example.farmirrigation.service.InspectRecordService;
import com.example.farmirrigation.service.InspectTaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/record")
@RequiredArgsConstructor
public class InspectRecordController {

    private final InspectRecordService inspectRecordService;
    private final InspectTaskService inspectTaskService;

    /**
     * 巡检员提交巡检记录 = 完成巡检打卡
     * 同时把任务状态置为 DONE
     */
    @PostMapping
    @Transactional
    public Result<?> submit(@RequestBody InspectRecord record) {
        // 兼容两种：从下拉选已有（taskId/deviceId 有值），或自由输入新的（taskNameText/deviceNameText 有值）
        if (record.getTaskId() == null && record.getTaskNameText() == null) {
            throw new BizException("请选择或填写巡检任务");
        }
        if (record.getDeviceId() == null && record.getDeviceNameText() == null) {
            throw new BizException("请选择或填写设备");
        }
        // taskNameText 去掉两端空格
        if (record.getTaskNameText() != null) record.setTaskNameText(record.getTaskNameText().trim());
        if (record.getDeviceNameText() != null) record.setDeviceNameText(record.getDeviceNameText().trim());

        Long uid = UserContext.getId();
        record.setInspectorId(uid);
        record.setCheckTime(LocalDateTime.now());
        record.setCreateTime(LocalDateTime.now());
        if (record.getIsNormal() == null) record.setIsNormal(1);
        inspectRecordService.save(record);

        // 只有用已有任务 ID 才标记完成
        if (record.getTaskId() != null) {
            InspectTask task = inspectTaskService.getById(record.getTaskId());
            if (task != null && !"DONE".equals(task.getStatus())) {
                task.setStatus("DONE");
                inspectTaskService.updateById(task);
            }
        }
        return Result.ok("巡检打卡成功");
    }

    @GetMapping("/page")
    public Result<?> page(@RequestParam(defaultValue = "1") long current,
                          @RequestParam(defaultValue = "10") long size,
                          @RequestParam(required = false) Long taskId,
                          @RequestParam(required = false) Long inspectorId) {
        LambdaQueryWrapper<InspectRecord> qw = new LambdaQueryWrapper<>();
        if (taskId != null) qw.eq(InspectRecord::getTaskId, taskId);
        if (inspectorId != null) qw.eq(InspectRecord::getInspectorId, inspectorId);
        // 巡检员仅看自己的记录
        if ("INSPECTOR".equals(UserContext.getRole()) && inspectorId == null) {
            qw.eq(InspectRecord::getInspectorId, UserContext.getId());
        }
        qw.orderByDesc(InspectRecord::getId);
        return Result.ok(inspectRecordService.page(new Page<>(current, size), qw));
    }

    @GetMapping("/list")
    public Result<List<InspectRecord>> list() {
        LambdaQueryWrapper<InspectRecord> qw = new LambdaQueryWrapper<>();
        if ("INSPECTOR".equals(UserContext.getRole())) {
            qw.eq(InspectRecord::getInspectorId, UserContext.getId());
        }
        qw.orderByDesc(InspectRecord::getId);
        return Result.ok(inspectRecordService.list(qw));
    }
}
