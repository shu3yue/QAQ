package com.example.farmirrigation.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.farmirrigation.common.BizException;
import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.common.UserContext;
import com.example.farmirrigation.entity.WorkOrder;
import com.example.farmirrigation.service.WorkOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/order")
@RequiredArgsConstructor
public class WorkOrderController {

    private final WorkOrderService workOrderService;

    /**
     * 巡检员提交报修工单（支持选已有设备或自由输入）
     */
    @PostMapping("/report")
    public Result<?> submitReport(@RequestBody WorkOrder body) {
        if (body.getDeviceId() == null && (body.getDeviceNameText() == null || body.getDeviceNameText().isBlank())) {
            throw new BizException("请选择或填写故障设备");
        }
        if (body.getFaultDesc() == null || body.getFaultDesc().isBlank()) {
            throw new BizException("请填写故障描述");
        }
        Long uid = UserContext.getId();
        body.setReporterId(uid);
        body.setStatus("PENDING_AUDIT");
        body.setOrderCode("WO" + System.currentTimeMillis());
        body.setCreateTime(java.time.LocalDateTime.now());
        body.setUpdateTime(java.time.LocalDateTime.now());
        workOrderService.save(body);
        return Result.ok(body, "报修工单已提交");
    }

    /**
     * 运维派单：PENDING_AUDIT → PENDING_REPAIR
     */
    @PostMapping("/assign")
    public Result<?> assign(@RequestParam Long orderId,
                            @RequestParam Long repairmanId,
                            @RequestParam(required = false) String assignRemark) {
        WorkOrder order = workOrderService.assignRepairman(orderId, repairmanId, assignRemark);
        return Result.ok(order, "已派单");
    }

    /**
     * 运维结案：REPAIRED → CLOSED
     */
    @PostMapping("/close")
    public Result<?> close(@RequestParam Long orderId,
                           @RequestParam(required = false) String auditRemark) {
        WorkOrder order = workOrderService.closeOrder(orderId, auditRemark);
        return Result.ok(order, "工单已结案");
    }

    @GetMapping("/page")
    public Result<?> page(@RequestParam(defaultValue = "1") long current,
                          @RequestParam(defaultValue = "10") long size,
                          @RequestParam(required = false) String status,
                          @RequestParam(required = false) Long repairmanId,
                          @RequestParam(required = false) Long reporterId) {
        LambdaQueryWrapper<WorkOrder> qw = new LambdaQueryWrapper<>();
        if (status != null && !status.isBlank()) qw.eq(WorkOrder::getStatus, status);
        // 巡检员只看自己报的工单
        if ("INSPECTOR".equals(UserContext.getRole()) && reporterId == null) {
            qw.eq(WorkOrder::getReporterId, UserContext.getId());
        } else if (reporterId != null) {
            qw.eq(WorkOrder::getReporterId, reporterId);
        }
        if (repairmanId != null) qw.eq(WorkOrder::getRepairmanId, repairmanId);
        qw.orderByDesc(WorkOrder::getId);
        return Result.ok(workOrderService.page(new Page<>(current, size), qw));
    }

    @GetMapping("/list")
    public Result<List<WorkOrder>> list() {
        LambdaQueryWrapper<WorkOrder> qw = new LambdaQueryWrapper<>();
        if ("INSPECTOR".equals(UserContext.getRole())) {
            qw.eq(WorkOrder::getReporterId, UserContext.getId());
        }
        qw.orderByDesc(WorkOrder::getId);
        return Result.ok(workOrderService.list(qw));
    }

    @GetMapping("/{id}")
    public Result<WorkOrder> get(@PathVariable Long id) {
        WorkOrder order = workOrderService.getById(id);
        if (order == null) throw new BizException("工单不存在");
        return Result.ok(order);
    }
}
