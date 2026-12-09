package com.example.farmirrigation.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.farmirrigation.entity.WorkOrder;

public interface WorkOrderService extends IService<WorkOrder> {

    /**
     * 巡检员提交报修工单：状态置为 PENDING_AUDIT
     */
    WorkOrder submitReport(Long deviceId, Long reporterId, String faultDesc);

    /**
     * 运维派单：状态由 PENDING_AUDIT → PENDING_REPAIR
     */
    WorkOrder assignRepairman(Long orderId, Long repairmanId, String assignRemark);

    /**
     * 维修人员完成维修登记：状态由 PENDING_REPAIR → REPAIRED
     * 这里只更新工单状态，维修明细在 RepairRecordService 中保存
     */
    WorkOrder markRepaired(Long orderId);

    /**
     * 运维确认结案：状态由 REPAIRED → CLOSED
     */
    WorkOrder closeOrder(Long orderId, String auditRemark);
}
