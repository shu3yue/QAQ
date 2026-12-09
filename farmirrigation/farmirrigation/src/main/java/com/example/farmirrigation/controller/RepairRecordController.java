package com.example.farmirrigation.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.common.UserContext;
import com.example.farmirrigation.entity.RepairRecord;
import com.example.farmirrigation.service.RepairRecordService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/repair")
@RequiredArgsConstructor
public class RepairRecordController {

    private final RepairRecordService repairRecordService;

    /**
     * 维修人员提交维修登记：保存维修记录 + 推进工单状态为 REPAIRED
     */
    @PostMapping
    public Result<?> submit(@RequestParam Long orderId,
                            @RequestParam(required = false) String material,
                            @RequestParam(required = false) BigDecimal workHours,
                            @RequestParam String repairDesc) {
        UserContext.requireRole("OPS", "ADMIN");
        Long uid = UserContext.getId();
        RepairRecord rec = repairRecordService.submitRepair(
                orderId, uid, material, workHours, repairDesc);
        return Result.ok(rec, "维修登记成功");
    }

    @GetMapping("/page")
    public Result<?> page(@RequestParam(defaultValue = "1") long current,
                          @RequestParam(defaultValue = "10") long size,
                          @RequestParam(required = false) Long orderId) {
        LambdaQueryWrapper<RepairRecord> qw = new LambdaQueryWrapper<>();
        if (orderId != null) qw.eq(RepairRecord::getOrderId, orderId);
        qw.orderByDesc(RepairRecord::getId);
        return Result.ok(repairRecordService.page(new Page<>(current, size), qw));
    }

    @GetMapping("/list")
    public Result<List<RepairRecord>> list() {
        LambdaQueryWrapper<RepairRecord> qw = new LambdaQueryWrapper<>();
        qw.orderByDesc(RepairRecord::getId);
        return Result.ok(repairRecordService.list(qw));
    }
}
