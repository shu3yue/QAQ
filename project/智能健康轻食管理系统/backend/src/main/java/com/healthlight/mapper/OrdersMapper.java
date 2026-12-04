package com.healthlight.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.healthlight.entity.Orders;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import java.util.List;
import java.util.Map;

@Mapper
public interface OrdersMapper extends BaseMapper<Orders> {

    /** 营收趋势（近7天） */
    @Select("SELECT CAST(create_time AS DATE) AS \"date\", SUM(total_amount) AS revenue, COUNT(*) AS order_count " +
            "FROM orders WHERE create_time >= DATEADD('DAY', -6, CURRENT_DATE) " +
            "GROUP BY CAST(create_time AS DATE) ORDER BY \"date\" ASC")
    List<Map<String, Object>> selectRevenueTrend();

    /** 用户健康目标分布 */
    @Select("SELECT uh.diet_goal AS goal, COUNT(DISTINCT uh.user_id) AS \"count\" " +
            "FROM user_health uh GROUP BY uh.diet_goal")
    List<Map<String, Object>> selectDietGoalDistribution();

    /** 订单状态统计 */
    @Select("SELECT status, COUNT(*) AS \"count\" FROM orders GROUP BY status")
    List<Map<String, Object>> selectStatusCount();
}
