package com.example.farmirrigation.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.farmirrigation.entity.WorkOrder;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

public interface WorkOrderMapper extends BaseMapper<WorkOrder> {

    /**
     * 工单按状态统计
     */
    @Select("SELECT status AS name, COUNT(*) AS cnt FROM work_order WHERE deleted=0 GROUP BY status")
    List<Map<String, Object>> countByStatus();

    /** 工单按片区统计（JOIN device 取片区） */
    @Select("SELECT d.area AS name, COUNT(*) AS cnt FROM work_order w JOIN device d ON w.device_id=d.id WHERE w.deleted=0 GROUP BY d.area")
    List<Map<String, Object>> countByArea();

    /** 近 6 个月每月工单数（按创建时间，用于故障趋势曲线） */
    @Select("SELECT DATE_FORMAT(create_time,'%Y-%m') AS `month`, COUNT(*) AS cnt FROM work_order " +
            "WHERE deleted=0 AND create_time IS NOT NULL " +
            "AND create_time >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 5 MONTH),'%Y-%m-01') " +
            "GROUP BY `month` ORDER BY `month`")
    List<Map<String, Object>> countByMonth();
}
