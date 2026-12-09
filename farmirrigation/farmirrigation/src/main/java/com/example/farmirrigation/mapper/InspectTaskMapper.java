package com.example.farmirrigation.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.example.farmirrigation.entity.InspectTask;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

public interface InspectTaskMapper extends BaseMapper<InspectTask> {

    /**
     * 任务完成率统计：按状态分组
     */
    @Select("SELECT status AS name, COUNT(*) AS cnt FROM inspect_task WHERE deleted=0 GROUP BY status")
    List<Map<String, Object>> countByStatus();
}
