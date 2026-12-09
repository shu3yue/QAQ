package com.example.farmirrigation.service.impl;

import cn.hutool.core.date.DateTime;
import cn.hutool.core.date.DateUtil;
import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.farmirrigation.common.BizException;
import com.example.farmirrigation.common.OrderStatus;
import com.example.farmirrigation.entity.WorkOrder;
import com.example.farmirrigation.mapper.WorkOrderMapper;
import com.example.farmirrigation.service.WorkOrderService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class WorkOrderServiceImpl extends ServiceImpl<WorkOrderMapper, WorkOrder> implements WorkOrderService {

    /**
     * 生成工单编号：WO + yyyyMMdd + 3位随机数
     */
    private String genOrderCode() {
        String date = DateUtil.format(new DateTime(), "yyyyMMdd");
        int rand = ThreadLocalRandom.current().nextInt(100, 1000);
        return "WO" + date + rand;
    }

    @Override
    @Transactional
    public WorkOrder submitReport(Long deviceId, Long reporterId, String faultDesc) {
        if (deviceId == null) {
            throw new BizException("请选择故障设备");
        }
        if (StrUtil.isBlank(faultDesc)) {
            throw new BizException("请填写故障描述");
        }
        WorkOrder order = new WorkOrder();
        order.setOrderCode(genOrderCode());
        order.setDeviceId(deviceId);
        order.setReporterId(reporterId);
        order.setFaultDesc(faultDesc);
        order.setStatus(OrderStatus.PENDING_AUDIT.name());
        order.setCreateTime(LocalDateTime.now());
        order.setUpdateTime(LocalDateTime.now());
        this.save(order);
        return order;
    }

    @Override
    @Transactional
    public WorkOrder assignRepairman(Long orderId, Long repairmanId, String assignRemark) {
        WorkOrder order = this.getById(orderId);
        if (order == null) {
            throw new BizException("工单不存在");
        }
        if (!OrderStatus.canAssign(order.getStatus())) {
            throw new BizException("当前工单状态不允许派单：" + order.getStatus());
        }
        if (repairmanId == null) {
            throw new BizException("请选择维修人员");
        }
        order.setRepairmanId(repairmanId);
        order.setAssignRemark(assignRemark);
        order.setStatus(OrderStatus.PENDING_REPAIR.name());
        order.setUpdateTime(LocalDateTime.now());
        this.updateById(order);
        return order;
    }

    @Override
    @Transactional
    public WorkOrder markRepaired(Long orderId) {
        WorkOrder order = this.getById(orderId);
        if (order == null) {
            throw new BizException("工单不存在");
        }
        if (!OrderStatus.canRepair(order.getStatus())) {
            throw new BizException("当前工单状态不允许登记维修：" + order.getStatus());
        }
        order.setStatus(OrderStatus.REPAIRED.name());
        order.setUpdateTime(LocalDateTime.now());
        this.updateById(order);
        return order;
    }

    @Override
    @Transactional
    public WorkOrder closeOrder(Long orderId, String auditRemark) {
        WorkOrder order = this.getById(orderId);
        if (order == null) {
            throw new BizException("工单不存在");
        }
        if (!OrderStatus.canClose(order.getStatus())) {
            throw new BizException("当前工单状态不允许结案：" + order.getStatus());
        }
        order.setAuditRemark(auditRemark);
        order.setStatus(OrderStatus.CLOSED.name());
        order.setUpdateTime(LocalDateTime.now());
        this.updateById(order);
        return order;
    }
}
