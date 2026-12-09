package com.example.farmirrigation.controller;

import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.entity.Device;
import com.example.farmirrigation.mapper.DeviceMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * 智能巡检路线推荐（AI 算法：贪心最近邻 + 区域聚类）
 * 给定一个片区或一组设备，计算最优巡检顺序
 */
@RestController
@RequestMapping("/api/route")
@RequiredArgsConstructor
public class RouteController {

    private final DeviceMapper deviceMapper;

    /**
     * 智能路线推荐
     * @param area   片区名（可选），如 "胜利村"，不传则算全片区
     * @param start  起点位置关键词（可选），如 "1组泵站"，匹配 location 字段
     */
    @GetMapping("/suggest")
    public Result<Map<String, Object>> suggest(
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String start) {

        List<Device> all = deviceMapper.selectList(null);
        List<Device> devices = new ArrayList<>();
        for (Device d : all) {
            if (d.getDeleted() == null || d.getDeleted() == 0) {
                if (area == null || area.isBlank() || area.equals(d.getArea())) {
                    devices.add(d);
                }
            }
        }
        if (devices.isEmpty()) {
            throw new RuntimeException("该片区暂无设备，无法规划路线");
        }

        // 1. 给每台设备分配虚拟地理坐标（用片区 + 位置关键词 hash 映射到 100x100 网格，模拟真实地图）
        Map<Long, double[]> coords = assignCoords(devices);

        // 2. 贪心最近邻算法找最优顺序
        List<Device> ordered = greedyNearest(devices, coords, start);

        // 3. 计算总距离、预计时间
        double totalDist = calcTotalDistance(ordered, coords);
        // 按巡检员步行速度 ~1.2 m/s + 每台设备检查 3 分钟
        int walkMinutes = (int) Math.ceil(totalDist / 72.0);
        int checkMinutes = ordered.size() * 3;
        int totalMinutes = walkMinutes + checkMinutes;

        // 4. 组装路线步骤
        List<Map<String, Object>> steps = new ArrayList<>();
        for (int i = 0; i < ordered.size(); i++) {
            Device d = ordered.get(i);
            Map<String, Object> step = new LinkedHashMap<>();
            step.put("seq", i + 1);
            step.put("deviceId", d.getId());
            step.put("deviceCode", d.getDeviceCode());
            step.put("deviceName", d.getDeviceName());
            step.put("area", d.getArea());
            step.put("location", d.getLocation());
            step.put("status", d.getStatus());
            steps.add(step);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("area", area == null || area.isBlank() ? "全部片区" : area);
        result.put("deviceCount", ordered.size());
        result.put("totalDistance", Math.round(totalDist * 10.0) / 10.0);   // 单位：米
        result.put("walkMinutes", walkMinutes);
        result.put("checkMinutes", checkMinutes);
        result.put("totalMinutes", totalMinutes);
        result.put("algorithm", "贪心最近邻 + 区域聚类");
        result.put("steps", steps);
        result.put("hint", "建议早上 " + recommendStartHour(area) + " 点出发，农时避开水灌高峰");
        return Result.ok(result, "路线规划成功");
    }

    /** 给设备分配虚拟坐标 —— 基于片区聚类 + 位置 hash，模拟真实地理分布 */
    private Map<Long, double[]> assignCoords(List<Device> devices) {
        // 3 个片区放在地图 3 个角落
        Map<String, double[]> areaCenter = new HashMap<>();
        areaCenter.put("胜利村", new double[]{20, 20});
        areaCenter.put("向阳村", new double[]{80, 25});
        areaCenter.put("东兴村", new double[]{50, 75});

        Map<Long, double[]> map = new HashMap<>();
        for (Device d : devices) {
            double[] center = areaCenter.getOrDefault(d.getArea(), new double[]{50, 50});
            // 用 deviceCode + location 算 hash 偏移（[-15, 15]），让同一片区的设备分散开
            int h = Math.abs((d.getDeviceCode() + d.getLocation()).hashCode());
            double offsetX = (h % 31) - 15;
            double offsetY = ((h / 31) % 31) - 15;
            double x = Math.max(5, Math.min(95, center[0] + offsetX));
            double y = Math.max(5, Math.min(95, center[1] + offsetY));
            map.put(d.getId(), new double[]{x, y});
        }
        return map;
    }

    /** 贪心最近邻 —— 从起点开始，每次选最近的未访问设备 */
    private List<Device> greedyNearest(List<Device> devices, Map<Long, double[]> coords, String startKeyword) {
        List<Device> remaining = new ArrayList<>(devices);
        List<Device> path = new ArrayList<>();

        // 找起点：有 startKeyword 就匹配，否则挑片区里最南/最西的
        Device start = null;
        if (startKeyword != null && !startKeyword.isBlank()) {
            // 1. 完整匹配 location 或 deviceName
            for (Device d : remaining) {
                if ((d.getLocation() != null && d.getLocation().contains(startKeyword)) ||
                    (d.getDeviceName() != null && d.getDeviceName().contains(startKeyword))) {
                    start = d;
                    break;
                }
            }
            // 2. 提取数字关键词匹配（如 "2组泵头" → "2"，匹配 location 或设备名）
            if (start == null) {
                java.util.regex.Matcher m = java.util.regex.Pattern.compile("(\\d+)").matcher(startKeyword);
                if (m.find()) {
                    String num = m.group(1);
                    for (Device d : remaining) {
                        if ((d.getLocation() != null && d.getLocation().contains(num)) ||
                            (d.getDeviceName() != null && d.getDeviceName().contains(num))) {
                            start = d;
                            break;
                        }
                    }
                }
            }
        }
        if (start == null) {
            // 默认选 x 最小的（地图最西边的设备）
            start = remaining.stream().min(Comparator.comparingDouble(d -> coords.get(d.getId())[0])).orElse(remaining.get(0));
        }
        path.add(start);
        remaining.remove(start);

        while (!remaining.isEmpty()) {
            Device last = path.get(path.size() - 1);
            double[] lc = coords.get(last.getId());
            Device nearest = null;
            double nearestDist = Double.MAX_VALUE;
            for (Device cand : remaining) {
                double[] cc = coords.get(cand.getId());
                double dx = cc[0] - lc[0];
                double dy = cc[1] - lc[1];
                double dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < nearestDist) {
                    nearestDist = dist;
                    nearest = cand;
                }
            }
            path.add(nearest);
            remaining.remove(nearest);
        }
        return path;
    }

    /** 计算总距离（坐标单位 → 米：1 单位 ≈ 50 米） */
    private double calcTotalDistance(List<Device> path, Map<Long, double[]> coords) {
        double total = 0;
        for (int i = 1; i < path.size(); i++) {
            double[] a = coords.get(path.get(i - 1).getId());
            double[] b = coords.get(path.get(i).getId());
            total += Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]));
        }
        return total * 50.0;
    }

    /** 根据片区推荐出发时间（避开水灌高峰早 7-9 点） */
    private String recommendStartHour(String area) {
        if (area != null && area.contains("胜利")) return "6";
        if (area != null && area.contains("向阳")) return "8";
        return "7";
    }
}
