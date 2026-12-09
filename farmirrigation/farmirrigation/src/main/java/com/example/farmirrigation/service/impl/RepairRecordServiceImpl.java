package com.example.farmirrigation.service.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.example.farmirrigation.common.BizException;
import com.example.farmirrigation.entity.RepairRecord;
import com.example.farmirrigation.entity.WorkOrder;
import com.example.farmirrigation.mapper.RepairRecordMapper;
import com.example.farmirrigation.service.RepairRecordService;
import com.example.farmirrigation.service.WorkOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class RepairRecordServiceImpl extends ServiceImpl<RepairRecordMapper, RepairRecord> implements RepairRecordService {

    private final WorkOrderService workOrderService;

    @Override
    @Transactional
    public RepairRecord submitRepair(Long orderId, Long repairmanId, String material,
                                     java.math.BigDecimal workHours, String repairDesc) {
        if (orderId == null || repairmanId == null) {
            throw new BizException("缺少工单或维修人信息");
        }
        if (StrUtil.isBlank(repairDesc)) {
            throw new BizException("请填写维修过程说明");
        }
        // 推进工单状态机：PENDING_REPAIR → REPAIRED（校验在 markRepaired 内部完成）
        workOrderService.markRepaired(orderId);

        RepairRecord record = new RepairRecord();
        record.setOrderId(orderId);
        record.setRepairmanId(repairmanId);
        record.setMaterial(material);
        record.setWorkHours(workHours);
        record.setRepairDesc(repairDesc);
        record.setFinishTime(LocalDateTime.now());
        record.setCreateTime(LocalDateTime.now());
        this.save(record);
        return record;
    }
}
