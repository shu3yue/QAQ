package com.example.farmirrigation.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.example.farmirrigation.common.Result;
import com.example.farmirrigation.entity.AiRecognizeRecord;
import com.example.farmirrigation.service.AiRecognizeRecordService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * AI 巡检照片异常识别
 */
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiRecognizeController {

    private final AiRecognizeRecordService service;

    /** 对上传照片 + 巡检说明进行 AI 识别 */
    @PostMapping("/recognize")
    public Result<Map<String, Object>> recognize(@RequestBody Map<String, Object> body) {
        String photoPath = (String) body.get("photoPath");
        String remark = (String) body.get("remark");
        Long inspectRecordId = body.get("inspectRecordId") != null
                ? Long.parseLong(body.get("inspectRecordId").toString()) : null;
        Map<String, Object> r = service.recognize(photoPath, remark, inspectRecordId);
        return Result.ok(r, "AI 识别完成");
    }

    @GetMapping("/records")
    public Result<List<AiRecognizeRecord>> records() {
        return Result.ok(service.list(new LambdaQueryWrapper<AiRecognizeRecord>().eq(AiRecognizeRecord::getDeleted, 0)
                .orderByDesc(AiRecognizeRecord::getRecognizeTime)), "查询成功");
    }
}
