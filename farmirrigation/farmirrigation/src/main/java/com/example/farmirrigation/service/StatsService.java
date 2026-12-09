package com.example.farmirrigation.service;

import com.example.farmirrigation.mapper.DeviceMapper;
import com.example.farmirrigation.mapper.InspectTaskMapper;
import com.example.farmirrigation.mapper.WorkOrderMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 统计服务：聚合多个 Mapper 的 GROUP BY 结果
 */
@Service
@RequiredArgsConstructor
public class StatsService {

    private final DeviceMapper deviceMapper;
    private final InspectTaskMapper inspectTaskMapper;
    private final WorkOrderMapper workOrderMapper;

    public Map<String, Object> overview() {
        Map<String, Object> data = new HashMap<>();
        data.put("deviceByType", deviceMapper.countByType());
        data.put("taskByStatus", inspectTaskMapper.countByStatus());
        data.put("orderByStatus", workOrderMapper.countByStatus());
        return data;
    }

    /**
     * 故障趋势：近 6 个月每月工单数量（缺失月份补 0），前端画折线图
     */
    public Map<String, Object> trend() {
        java.time.LocalDate now = java.time.LocalDate.now();
        java.time.format.DateTimeFormatter fmt = java.time.format.DateTimeFormatter.ofPattern("yyyy-MM");
        Map<String, Integer> byMonth = new HashMap<>();
        for (Map<String, Object> m : workOrderMapper.countByMonth()) {
            byMonth.put(String.valueOf(m.get("month")), ((Number) m.get("cnt")).intValue());
        }
        java.util.List<String> months = new java.util.ArrayList<>();
        java.util.List<Integer> counts = new java.util.ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            String key = now.minusMonths(i).format(fmt);
            months.add(key);
            counts.add(byMonth.getOrDefault(key, 0));
        }
        Map<String, Object> data = new HashMap<>();
        data.put("months", months);
        data.put("counts", counts);
        int total = counts.stream().mapToInt(Integer::intValue).sum();
        data.put("total", total);
        return data;
    }

    /**
     * 故障热力图数据：按片区统计故障设备 + 工单数量
     * 前端 ECharts 热力图直接消费
     */
    public Map<String, Object> heatmap() {
        Map<String, Object> data = new HashMap<>();
        data.put("faultByArea", deviceMapper.countFaultByArea());
        data.put("orderByArea", workOrderMapper.countByArea());
        // 合并每个片区的 [故障设备数, 工单数]
        Map<String, int[]> merged = new java.util.LinkedHashMap<>();
        for (Map<String, Object> m : deviceMapper.countFaultByArea()) {
            String area = (String) m.get("name");
            int cnt = ((Number) m.get("cnt")).intValue();
            merged.put(area, new int[]{cnt, 0});
        }
        for (Map<String, Object> m : workOrderMapper.countByArea()) {
            String area = (String) m.get("name");
            int cnt = ((Number) m.get("cnt")).intValue();
            merged.computeIfAbsent(area, k -> new int[]{0, 0})[1] = cnt;
        }
        // X 轴 = 片区名（按合计降序），Y 轴 = 三个指标
        java.util.List<String> areas = new java.util.ArrayList<>(merged.keySet());
        areas.sort((a, b) -> Integer.compare(
                merged.get(b)[0] + merged.get(b)[1],
                merged.get(a)[0] + merged.get(a)[1]));
        java.util.List<String> metrics = java.util.Arrays.asList("故障设备", "工单数量", "合计");
        java.util.List<Map<String, Object>> points = new java.util.ArrayList<>();
        java.util.List<java.util.List<Integer>> cells = new java.util.ArrayList<>();
        for (int xi = 0; xi < areas.size(); xi++) {
            String area = areas.get(xi);
            int[] v = merged.get(area);
            int fault = v[0], order = v[1], total = fault + order;
            Map<String, Object> p = new HashMap<>();
            p.put("area", area);
            p.put("x", xi);
            p.put("y", 2);
            p.put("faultCnt", fault);
            p.put("orderCnt", order);
            p.put("total", total);
            points.add(p);
            cells.add(java.util.Arrays.asList(xi, 0, fault));
            cells.add(java.util.Arrays.asList(xi, 1, order));
            cells.add(java.util.Arrays.asList(xi, 2, total));
        }
        data.put("points", points);
        data.put("xAxis", areas);
        data.put("yAxis", metrics);
        data.put("cells", cells);
        return data;
    }
}
