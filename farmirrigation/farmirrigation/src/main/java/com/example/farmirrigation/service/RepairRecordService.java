package com.example.farmirrigation.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.example.farmirrigation.entity.RepairRecord;

public interface RepairRecordService extends IService<RepairRecord> {

    /**
     * 维修人员提交维修登记：保存维修记录 + 推进工单状态为 REPAIRED
     */
    RepairRecord submitRepair(Long orderId, Long repairmanId, String material,
                              java.math.BigDecimal workHours, String repairDesc);
}
