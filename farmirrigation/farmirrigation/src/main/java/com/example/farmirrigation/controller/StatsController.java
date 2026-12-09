package com.example.farmirrigation.controller;

import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.service.PredictService;
import com.example.farmirrigation.service.StatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
public class StatsController {

    private final StatsService statsService;
    private final PredictService predictService;

    @GetMapping("/overview")
    public Result<Map<String, Object>> overview() {
        return Result.ok(statsService.overview());
    }

    @GetMapping("/heatmap")
    public Result<Map<String, Object>> heatmap() {
        return Result.ok(statsService.heatmap());
    }

    /** 故障趋势曲线 —— 近 6 个月工单数 */
    @GetMapping("/trend")
    public Result<Map<String, Object>> trend() {
        return Result.ok(statsService.trend());
    }

    /** 故障预测 —— 指数分布可靠度模型 */
    @GetMapping("/predict")
    public Result<Map<String, Object>> predict() {
        return Result.ok(predictService.predict());
    }
}
