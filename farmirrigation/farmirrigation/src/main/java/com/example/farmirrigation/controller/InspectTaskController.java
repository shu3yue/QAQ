package com.example.farmirrigation.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.farmirrigation.common.BizException;
import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.common.UserContext;
import com.example.farmirrigation.entity.InspectTask;
import com.example.farmirrigation.service.InspectTaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/task")
@RequiredArgsConstructor
public class InspectTaskController {

    private final InspectTaskService inspectTaskService;

    @GetMapping("/page")
    public Result<?> page(@RequestParam(defaultValue = "1") long current,
                          @RequestParam(defaultValue = "10") long size,
                          @RequestParam(required = false) String taskName,
                          @RequestParam(required = false) Long inspectorId,
                          @RequestParam(required = false) String status) {
        LambdaQueryWrapper<InspectTask> qw = new LambdaQueryWrapper<>();
        if (taskName != null && !taskName.isBlank()) qw.like(InspectTask::getTaskName, taskName);
        // 巡检员只能看自己的任务
        if ("INSPECTOR".equals(UserContext.getRole()) && inspectorId == null) {
            inspectorId = UserContext.getId();
        }
        if (inspectorId != null) qw.eq(InspectTask::getInspectorId, inspectorId);
        if (status != null && !status.isBlank()) qw.eq(InspectTask::getStatus, status);
        qw.orderByDesc(InspectTask::getId);
        return Result.ok(inspectTaskService.page(new Page<>(current, size), qw));
    }

    @GetMapping("/list")
    public Result<List<InspectTask>> list() {
        LambdaQueryWrapper<InspectTask> qw = new LambdaQueryWrapper<>();
        if ("INSPECTOR".equals(UserContext.getRole())) {
            qw.eq(InspectTask::getInspectorId, UserContext.getId());
        }
        qw.orderByDesc(InspectTask::getId);
        return Result.ok(inspectTaskService.list(qw));
    }

    @PostMapping
    public Result<?> save(@RequestBody InspectTask task) {
        if (!"OPS".equals(UserContext.getRole()) && !"ADMIN".equals(UserContext.getRole())) {
            throw new BizException(403, "仅运维或管理员可创建任务");
        }
        if (task.getTaskName() == null || task.getTaskName().isBlank()) {
            throw new BizException("请填写任务名称");
        }
        if (task.getDeviceId() == null) {
            throw new BizException("请选择巡检设备");
        }
        if (task.getStatus() == null) task.setStatus("PENDING");
        task.setCreateTime(LocalDateTime.now());
        inspectTaskService.save(task);
        return Result.ok("任务创建成功");
    }

    @PutMapping
    public Result<?> update(@RequestBody InspectTask task) {
        inspectTaskService.updateById(task);
        return Result.ok("修改成功");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        inspectTaskService.removeById(id);
        return Result.ok("删除成功");
    }
}
