package com.example.farmirrigation.service;

import com.example.farmirrigation.entity.Device;
import com.example.farmirrigation.entity.WorkOrder;
import com.example.farmirrigation.mapper.DeviceMapper;
import com.example.farmirrigation.mapper.WorkOrderMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 故障预测服务
 * 基于指数分布可靠度模型：R(t) = e^(-t/MTBF)
 *   MTBF = Mean Time Between Failures（平均故障间隔）
 *   故障概率 = 1 - R(t)
 */
@Service
@RequiredArgsConstructor
public class PredictService {

    private final DeviceMapper deviceMapper;
    private final WorkOrderMapper workOrderMapper;

    public Map<String, Object> predict() {
        List<Device> devices = deviceMapper.selectList(
                new LambdaQueryWrapper<Device>().eq(Device::getDeleted, 0));
        List<WorkOrder> orders = workOrderMapper.selectList(
                new LambdaQueryWrapper<WorkOrder>().eq(WorkOrder::getDeleted, 0));

        // 按 deviceId 聚合工单
        Map<Long, List<WorkOrder>> byDevice = orders.stream()
                .filter(o -> o.getDeviceId() != null)
                .collect(Collectors.groupingBy(WorkOrder::getDeviceId));

        // 按设备类型聚合工单 → 算类型级 MTBF
        Map<String, List<WorkOrder>> byType = new HashMap<>();
        for (Device d : devices) {
            List<WorkOrder> ds = byDevice.getOrDefault(d.getId(), Collections.emptyList());
            byType.computeIfAbsent(d.getDeviceType() != null ? d.getDeviceType() : "未知",
                    k -> new ArrayList<>()).addAll(ds);
        }
        // 类型级 MTBF（天）：该类型所有相邻故障日期差的平均值
        Map<String, Double> typeMTBF = new HashMap<>();
        for (Map.Entry<String, List<WorkOrder>> e : byType.entrySet()) {
            List<WorkOrder> sorted = e.getValue().stream()
                    .filter(o -> o.getCreateTime() != null)
                    .sorted(Comparator.comparing(WorkOrder::getCreateTime))
                    .toList();
            if (sorted.size() >= 2) {
                double sum = 0;
                for (int i = 1; i < sorted.size(); i++) {
                    long days = ChronoUnit.DAYS.between(sorted.get(i - 1).getCreateTime(),
                            sorted.get(i).getCreateTime());
                    sum += Math.max(days, 1);
                }
                typeMTBF.put(e.getKey(), sum / (sorted.size() - 1));
            } else {
                typeMTBF.put(e.getKey(), 180.0); // 数据不足 → 假设半年
            }
        }

        // 对每台设备算预测
        List<Map<String, Object>> list = new ArrayList<>();
        LocalDate today = LocalDate.now();

        for (Device d : devices) {
            List<WorkOrder> myOrders = byDevice.getOrDefault(d.getId(), Collections.emptyList());
            int faultCount = myOrders.size();

            // 最近故障日期
            Optional<LocalDateTime> lastFault = myOrders.stream()
                    .map(WorkOrder::getCreateTime).filter(Objects::nonNull)
                    .max(LocalDateTime::compareTo);

            // 设备已使用天数
            long installDays = d.getInstallDate() != null
                    ? ChronoUnit.DAYS.between(d.getInstallDate(), today) : 365;

            // 类型级 MTBF（天）
            String type = d.getDeviceType() != null ? d.getDeviceType() : "未知";
            double mtbf = typeMTBF.getOrDefault(type, 180.0);

            // 指数可靠度：R(t) = e^(-t/MTBF)
            // t = 距上次故障的天数（首次故障则用已使用天数）
            double t = lastFault.map(lf -> ChronoUnit.DAYS.between(lf.toLocalDate(), today))
                    .orElse(installDays);
            t = Math.max(t, 1);
            double reliability = Math.exp(-t / mtbf);       // 可靠度 0~1
            double faultProb = 1 - reliability;              // 故障概率 0~1
            double faultProbPct = Math.round(faultProb * 1000.0) / 10.0;

            // 下次预计故障日期 = 上次故障 + MTBF（或安装日期 + MTBF）
            LocalDate nextFaultDate = lastFault.map(lf -> lf.toLocalDate().plusDays((long) mtbf))
                    .orElse(d.getInstallDate() != null
                            ? d.getInstallDate().plusDays((long) mtbf)
                            : today.plusDays((long) mtbf));

            // 建议维保日期 = 下次故障前 15 天
            LocalDate suggestMaintenance = nextFaultDate.minusDays(15);
            boolean urgent = suggestMaintenance.isBefore(today);

            // 综合风险分（0-100）：故障概率权重 60 + 使用年数权重 25 + 当前状态权重 15
            double years = installDays / 365.0;
            double score = faultProb * 60
                    + Math.min(years / 5.0, 1.0) * 25
                    + ("FAULT".equals(d.getStatus()) ? 15 : 0);
            score = Math.round(Math.min(score, 100.0) * 10.0) / 10.0;

            String riskLevel;
            if (score >= 70) riskLevel = "high";
            else if (score >= 40) riskLevel = "medium";
            else riskLevel = "low";

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("deviceId", d.getId());
            item.put("deviceCode", d.getDeviceCode());
            item.put("deviceName", d.getDeviceName());
            item.put("deviceType", type);
            item.put("area", d.getArea());
            item.put("status", d.getStatus());
            item.put("installDate", d.getInstallDate() != null ? d.getInstallDate().toString() : null);
            item.put("installDays", installDays);
            item.put("faultCount", faultCount);
            item.put("lastFaultDate", lastFault.map(l -> l.toLocalDate().toString()).orElse("无历史"));
            item.put("mtbfDays", Math.round(mtbf));
            item.put("reliability", Math.round(reliability * 1000.0) / 10.0);
            item.put("faultProbPct", faultProbPct);
            item.put("nextFaultDate", nextFaultDate.toString());
            item.put("suggestMaintenance", suggestMaintenance.toString());
            item.put("urgent", urgent);
            item.put("riskScore", score);
            item.put("riskLevel", riskLevel);
            list.add(item);
        }

        // 按风险分降序（高风险排前面）
        list.sort((a, b) -> Double.compare((Double) b.get("riskScore"), (Double) a.get("riskScore")));

        // 汇总统计
        Map<String, Object> summary = new LinkedHashMap<>();
        long highCount = list.stream().filter(x -> "high".equals(x.get("riskLevel"))).count();
        long mediumCount = list.stream().filter(x -> "medium".equals(x.get("riskLevel"))).count();
        long lowCount = list.stream().filter(x -> "low".equals(x.get("riskLevel"))).count();
        long urgentCount = list.stream().filter(x -> (Boolean) x.get("urgent")).count();
        summary.put("totalDevices", list.size());
        summary.put("highRiskCount", highCount);
        summary.put("mediumRiskCount", mediumCount);
        summary.put("lowRiskCount", lowCount);
        summary.put("urgentCount", urgentCount);
        summary.put("algorithm", "指数分布可靠度模型 R(t)=e^(-t/MTBF)");

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("summary", summary);
        result.put("predictions", list);
        return result;
    }
}
