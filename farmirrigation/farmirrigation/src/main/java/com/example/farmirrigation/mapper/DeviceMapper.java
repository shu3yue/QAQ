package com.example.farmirrigation.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.farmirrigation.entity.Device;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

public interface DeviceMapper extends BaseMapper<Device> {

    /**
     * 按设备类型统计数量
     */
    @Select("SELECT device_type AS name, COUNT(*) AS cnt FROM device WHERE deleted=0 GROUP BY device_type")
    List<Map<String, Object>> countByType();

    /** 故障设备按片区统计 */
    @Select("SELECT area AS name, COUNT(*) AS cnt FROM device WHERE deleted=0 AND status='FAULT' GROUP BY area")
    List<Map<String, Object>> countFaultByArea();
}
